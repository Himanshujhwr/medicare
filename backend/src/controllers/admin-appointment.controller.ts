import { Request, Response } from "express";
import { z } from "zod";
import {
  getAdminAppointments,
  cancelAdminAppointment,
} from "../services/admin-appointment.service";

export async function listAdminAppointments(req: Request, res: Response) {
  try {
    const result = await getAdminAppointments({
      search: String(req.query.search || ""),
      status: String(req.query.status || "ALL"),
      dateFrom: req.query.dateFrom ? String(req.query.dateFrom) : undefined,
      dateTo: req.query.dateTo ? String(req.query.dateTo) : undefined,
      page: Number(req.query.page) || 1,
      limit: Number(req.query.limit) || 10,
    });

    return res.status(200).json({
      success: true,
      data: result.appointments,
      pagination: result.pagination,
    });
  } catch (error) {
    if (
      error instanceof Error &&
      [
        "INVALID_DATE_FILTER",
        "INVALID_DATE_RANGE",
        "INVALID_APPOINTMENT_STATUS",
      ].includes(error.message)
    ) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    console.error("List admin appointments error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve appointments",
    });
  }
}

export async function cancelAdminAppointmentController(
  req: Request,
  res: Response,
) {
  try {
    const { id } = z.object({ id: z.string().uuid() }).parse(req.params);

    const appointment = await cancelAdminAppointment(id);

    return res.status(200).json({
      success: true,
      message: "Appointment cancelled successfully",
      data: appointment,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment ID",
      });
    }

    if (error instanceof Error) {
      if (error.message === "APPOINTMENT_NOT_FOUND") {
        return res.status(404).json({
          success: false,
          message: "Appointment not found",
        });
      }

      if (error.message === "APPOINTMENT_NOT_CANCELLABLE") {
        return res.status(400).json({
          success: false,
          message: "Only booked appointments can be cancelled",
        });
      }
    }

    console.error("Cancel admin appointment error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to cancel appointment",
    });
  }
}
