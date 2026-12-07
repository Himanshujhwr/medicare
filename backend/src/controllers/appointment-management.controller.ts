import { Request, Response } from "express";
import { z } from "zod";
import { Prisma } from "../generated/prisma/client";
import type { AuthRequest } from "../middleware/auth.middleware";
import {
  bookAppointment,
  getPatientAppointments,
  cancelAppointment,
  rescheduleAppointment,
} from "../services/appointment.service";

const bookingSchema = z.object({
  doctorId: z.string().uuid(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  startTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
  reason: z.string().trim().max(500).optional(),
});

const rescheduleSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  startTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
});

function handleAppointmentError(error: unknown, res: Response) {
  if (error instanceof z.ZodError) {
    return res.status(400).json({
      success: false,
      message: "Invalid request data",
      errors: error.issues,
    });
  }

  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2002"
  ) {
    return res.status(409).json({
      success: false,
      message: "This appointment slot has already been booked",
    });
  }

  const messages: Record<string, { status: number; message: string }> = {
    INVALID_DATE: { status: 400, message: "Invalid appointment date" },
    INVALID_TIME: { status: 400, message: "Invalid appointment time" },
    PAST_DATE: { status: 400, message: "Past dates cannot be booked" },
    PAST_TIME: { status: 400, message: "Past times cannot be booked" },
    DOCTOR_NOT_FOUND: {
      status: 404,
      message: "Doctor not found or unavailable",
    },
    DOCTOR_WEEKLY_OFF: { status: 400, message: "Doctor is off on this day" },
    OUTSIDE_DOCTOR_HOURS: {
      status: 400,
      message: "Time is outside doctor availability",
    },
    SLOT_ALREADY_BOOKED: {
      status: 409,
      message: "This slot is already booked",
    },
    APPOINTMENT_NOT_FOUND: { status: 404, message: "Appointment not found" },
    APPOINTMENT_NOT_CANCELLABLE: {
      status: 400,
      message: "Appointment cannot be cancelled",
    },
    APPOINTMENT_NOT_RESCHEDULABLE: {
      status: 400,
      message: "Appointment cannot be rescheduled",
    },
  };

  if (error instanceof Error && messages[error.message]) {
    const item = messages[error.message];
    return res.status(item.status).json({
      success: false,
      message: item.message,
    });
  }

  console.error("Appointment operation error:", error);

  return res.status(500).json({
    success: false,
    message: "Appointment operation failed",
  });
}

export async function createPatientAppointment(req: Request, res: Response) {
  try {
    const authReq = req as AuthRequest;
    const data = bookingSchema.parse(req.body);

    const appointment = await bookAppointment({
      ...data,
      patientId: authReq.user!.id,
    });

    return res.status(201).json({
      success: true,
      message: "Appointment booked successfully",
      data: appointment,
    });
  } catch (error) {
    return handleAppointmentError(error, res);
  }
}

export async function myAppointments(req: Request, res: Response) {
  try {
    const authReq = req as AuthRequest;
    const appointments = await getPatientAppointments(authReq.user!.id);

    return res.status(200).json({
      success: true,
      data: appointments,
    });
  } catch (error) {
    return handleAppointmentError(error, res);
  }
}

export async function cancelPatientAppointment(req: Request, res: Response) {
  try {
    const authReq = req as AuthRequest;
    const { id } = z.object({ id: z.string().uuid() }).parse(req.params);

    const appointment = await cancelAppointment(id, authReq.user!.id);

    return res.status(200).json({
      success: true,
      message: "Appointment cancelled successfully",
      data: appointment,
    });
  } catch (error) {
    return handleAppointmentError(error, res);
  }
}

export async function reschedulePatientAppointment(
  req: Request,
  res: Response,
) {
  try {
    const authReq = req as AuthRequest;
    const { id } = z.object({ id: z.string().uuid() }).parse(req.params);
    const data = rescheduleSchema.parse(req.body);

    const appointment = await rescheduleAppointment(
      id,
      authReq.user!.id,
      data.date,
      data.startTime,
    );

    return res.status(200).json({
      success: true,
      message: "Appointment rescheduled successfully",
      data: appointment,
    });
  } catch (error) {
    return handleAppointmentError(error, res);
  }
}
