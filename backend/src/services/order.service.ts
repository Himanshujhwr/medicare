import { prisma } from "../config/database";

interface OrderItemInput {
  medicineId: string;
  quantity: number;
}

export async function createPatientOrder(
  patientId: string,
  items: OrderItemInput[],
) {
  if (!items.length) {
    throw new Error("EMPTY_ORDER");
  }

  // Combine duplicate medicine IDs to avoid duplicate cart lines.
  const quantities = new Map<string, number>();

  for (const item of items) {
    if (!Number.isInteger(item.quantity) || item.quantity < 1) {
      throw new Error("INVALID_QUANTITY");
    }

    quantities.set(
      item.medicineId,
      (quantities.get(item.medicineId) || 0) + item.quantity,
    );
  }

  return prisma.$transaction(async (tx) => {
    const orderItems = [];
    let total = 0;

    for (const [medicineId, quantity] of quantities) {
      const medicine = await tx.medicine.findFirst({
        where: {
          id: medicineId,
          isDeleted: false,
        },
      });

      if (!medicine) {
        throw new Error("MEDICINE_NOT_FOUND");
      }

      const today = new Date();
      today.setUTCHours(0, 0, 0, 0);

      if (medicine.expiryDate < today) {
        throw new Error("MEDICINE_EXPIRED");
      }

      if (medicine.stock < quantity) {
        throw new Error("INSUFFICIENT_STOCK");
      }

      // Atomic conditional decrement prevents stock becoming negative.
      const stockUpdate = await tx.medicine.updateMany({
        where: {
          id: medicineId,
          isDeleted: false,
          stock: { gte: quantity },
          expiryDate: { gte: today },
        },
        data: {
          stock: { decrement: quantity },
        },
      });

      if (stockUpdate.count !== 1) {
        throw new Error("INSUFFICIENT_STOCK");
      }

      const unitPrice = Number(medicine.price);
      total += unitPrice * quantity;

      orderItems.push({
        medicineId,
        quantity,
        unitPrice,
      });
    }

    const order = await tx.order.create({
      data: {
        patientId,
        total,
        status: "PLACED",
        items: {
          create: orderItems,
        },
      },
      include: {
        items: {
          include: {
            medicine: true,
          },
        },
      },
    });

    return order;
  });
}

export async function getPatientOrders(patientId: string) {
  return prisma.order.findMany({
    where: { patientId },
    include: {
      items: {
        include: {
          medicine: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function getAllOrders() {
  return prisma.order.findMany({
    include: {
      patient: {
        select: {
          name: true,
          email: true,
          phone: true,
        },
      },
      items: {
        include: {
          medicine: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function updateOrderStatus(
  orderId: string,
  status: "PROCESSING" | "FULFILLED",
) {
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { id: orderId },
    });

    if (!order) {
      throw new Error("ORDER_NOT_FOUND");
    }

    const allowedTransition =
      (order.status === "PLACED" && status === "PROCESSING") ||
      (order.status === "PROCESSING" && status === "FULFILLED");

    if (!allowedTransition) {
      throw new Error("INVALID_ORDER_STATUS");
    }

    return tx.order.update({
      where: { id: orderId },
      data: { status },
    });
  });
}
