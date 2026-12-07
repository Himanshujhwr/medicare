import { Request, Response } from "express";
import { z } from "zod";
import {
  getAdminDoctors,
  updateDoctorStatus,
} from "../services/admin-doctor.service";

const listSchema = z.object({
  search: z.string().trim().optional(),
  status: z.enum(["ALL", "ACTIVE", "INACTIVE"]).optional(),
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(50).optional(),
});

const paramsSchema = z.object({
  id: z.string().uuid(),
});

const statusSchema = z.object({
  isActive: z.boolean(),
});

export async function listAdminDoctors(req: Request, res: Response) {
  try {
    const query = listSchema.parse(req.query);
    const result = await getAdminDoctors(query);

    return res.status(200).json({
      success: true,
      data: result.doctors,
      pagination: result.pagination,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        message: "Invalid doctor search parameters",
        errors: error.issues,
      });
    }

    console.error("Admin doctor list error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve doctors",
    });
  }
}

export async function changeAdminDoctorStatus(req: Request, res: Response) {
  try {
    const { id } = paramsSchema.parse(req.params);
    const { isActive } = statusSchema.parse(req.body);

    const doctor = await updateDoctorStatus(id, isActive);

    return res.status(200).json({
      success: true,
      message: isActive
        ? "Doctor activated successfully"
        : "Doctor deactivated successfully",
      data: doctor,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        message: "Invalid doctor status request",
        errors: error.issues,
      });
    }

    if (error instanceof Error && error.message === "DOCTOR_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: "Doctor not found",
      });
    }

    console.error("Admin doctor status error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update doctor status",
    });
  }
}
