import { Request, Response } from "express";
import { z } from "zod";
import { AuthRequest } from "../middleware/auth.middleware";
import {
  createPatientOrder,
  getPatientOrders,
  getAllOrders,
  updateOrderStatus,
} from "../services/order.service";

const orderSchema = z.object({
  items: z
    .array(
      z.object({
        medicineId: z.string().uuid(),
        quantity: z.coerce.number().int().min(1),
      }),
    )
    .min(1, "Add at least one medicine"),
});

export async function placeOrder(req: AuthRequest, res: Response) {
  const parsed = orderSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid order data",
      errors: parsed.error.flatten(),
    });
  }

  try {
    const order = await createPatientOrder(req.user!.id, parsed.data.items);

    return res.status(201).json({
      success: true,
      message: "Order placed successfully",
      data: order,
    });
  } catch (error) {
    const messages: Record<string, { status: number; message: string }> = {
      EMPTY_ORDER: {
        status: 400,
        message: "Order must contain at least one medicine",
      },
      INVALID_QUANTITY: { status: 400, message: "Quantity must be at least 1" },
      MEDICINE_NOT_FOUND: {
        status: 404,
        message: "Medicine not found or unavailable",
      },
      MEDICINE_EXPIRED: {
        status: 400,
        message: "Expired medicines cannot be ordered",
      },
      INSUFFICIENT_STOCK: {
        status: 409,
        message: "Insufficient stock available",
      },
    };

    const key = error instanceof Error ? error.message : "";
    const knownError = messages[key];

    if (knownError) {
      return res.status(knownError.status).json({
        success: false,
        message: knownError.message,
      });
    }

    console.error("Place order error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to place order",
    });
  }
}

export async function myOrders(req: AuthRequest, res: Response) {
  try {
    const orders = await getPatientOrders(req.user!.id);

    return res.status(200).json({
      success: true,
      count: orders.length,
      data: orders,
    });
  } catch (error) {
    console.error("Get patient orders error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch orders",
    });
  }
}

export async function allOrders(_req: Request, res: Response) {
  try {
    const orders = await getAllOrders();

    return res.status(200).json({
      success: true,
      count: orders.length,
      data: orders,
    });
  } catch (error) {
    console.error("Get all orders error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch orders",
    });
  }
}

export async function changeOrderStatus(req: Request, res: Response) {
  try {
    const id = String(req.params.id);
    const { status } = req.body;

    if (!["PROCESSING", "FULFILLED"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be PROCESSING or FULFILLED",
      });
    }

    const order = await updateOrderStatus(id, status);

    return res.status(200).json({
      success: true,
      message: `Order status updated to ${status}`,
      data: order,
    });
  } catch (error) {
    const key = error instanceof Error ? error.message : "";

    if (key === "ORDER_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    if (key === "INVALID_ORDER_STATUS") {
      return res.status(400).json({
        success: false,
        message: "Invalid order status transition",
      });
    }

    console.error("Change order status error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to update order status",
    });
  }
}
