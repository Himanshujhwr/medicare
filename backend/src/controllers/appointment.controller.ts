import { Request, Response } from "express";
import { z } from "zod";
import { getAvailableSlots } from "../services/appointment.service";

const paramsSchema = z.object({
  doctorId: z.string().uuid(),
});

const querySchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

export async function availableSlots(req: Request, res: Response) {
  try {
    const { doctorId } = paramsSchema.parse(req.params);
    const { date } = querySchema.parse(req.query);

    const result = await getAvailableSlots(doctorId, date);

    return res.status(200).json({
      success: true,
      message: "Available slots retrieved successfully",
      data: result,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        message: "Invalid doctor ID or date",
        errors: error.issues,
      });
    }

    if (error instanceof Error) {
      const statusMap: Record<string, number> = {
        DOCTOR_NOT_FOUND: 404,
        INVALID_DATE: 400,
        PAST_DATE: 400,
        INVALID_DOCTOR_SCHEDULE: 500,
      };

      const status = statusMap[error.message];

      if (status) {
        return res.status(status).json({
          success: false,
          message: error.message,
        });
      }
    }

    console.error("Available slots error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve available slots",
    });
  }
}
