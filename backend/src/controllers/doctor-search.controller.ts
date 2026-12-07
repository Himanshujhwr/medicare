import { Request, Response } from "express";
import { z } from "zod";
import { getDoctors, getDoctorById } from "../services/doctor.service";

const searchSchema = z.object({
  search: z.string().trim().max(100).optional(),
  specialization: z.string().trim().max(100).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

export async function listDoctors(req: Request, res: Response) {
  try {
    const filters = searchSchema.parse(req.query);
    const result = await getDoctors(filters);

    return res.status(200).json({
      success: true,
      message: "Doctors retrieved successfully",
      data: result.doctors,
      pagination: result.pagination,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        message: "Invalid search parameters",
        errors: error.issues,
      });
    }

    console.error("List doctors error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve doctors",
    });
  }
}

export async function doctorDetails(req: Request, res: Response) {
  try {
    const doctorId = z.string().uuid().parse(req.params.id);
    const doctor = await getDoctorById(doctorId);

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Doctor profile retrieved successfully",
      data: doctor,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        message: "Invalid doctor ID",
      });
    }

    console.error("Doctor details error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve doctor profile",
    });
  }
}
