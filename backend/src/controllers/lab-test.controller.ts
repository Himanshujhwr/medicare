import { Request, Response } from "express";
import { z } from "zod";
import { AuthRequest } from "../middleware/auth.middleware";
import {
  getLabTests,
  createLabTest,
  bookLabTest,
  doctorOrderLabTest,
  getPatientLabBookings,
  getAllLabBookings,
  updateLabBooking,
} from "../services/lab-test.service";

const createTestSchema = z.object({
  name: z.string().trim().min(2),
  description: z.string().optional(),
  price: z.coerce.number().min(0),
  duration: z.string().optional(),
});

const bookingSchema = z.object({
  labTestId: z.string().uuid(),
  date: z.string().refine((value) => !Number.isNaN(Date.parse(value))),
});

const doctorOrderSchema = bookingSchema.extend({
  patientId: z.string().uuid(),
});

const updateSchema = z.object({
  status: z.enum(["SAMPLE_COLLECTED", "COMPLETED"]),
  reportUrl: z.string().url().optional(),
});

function handleError(res: Response, error: unknown) {
  const message = error instanceof Error ? error.message : "SERVER_ERROR";
  const status =
    message === "LAB_TEST_NOT_FOUND" ||
    message === "PATIENT_NOT_FOUND" ||
    message === "LAB_BOOKING_NOT_FOUND"
      ? 404
      : message === "INVALID_LAB_STATUS" || message === "REPORT_URL_REQUIRED"
        ? 400
        : 500;

  return res.status(status).json({ success: false, message });
}

export async function listLabTests(_req: Request, res: Response) {
  try {
    const tests = await getLabTests();
    return res.json({ success: true, data: tests });
  } catch (error) {
    return handleError(res, error);
  }
}

export async function addLabTest(req: Request, res: Response) {
  try {
    const data = createTestSchema.parse(req.body);
    const test = await createLabTest(data);
    return res.status(201).json({ success: true, data: test });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ success: false, errors: error.issues });
    }
    return handleError(res, error);
  }
}

export async function createPatientLabBooking(req: AuthRequest, res: Response) {
  try {
    const data = bookingSchema.parse(req.body);
    const date = new Date(`${data.date}T00:00:00.000Z`);

    if (
      date < new Date(new Date().toISOString().slice(0, 10) + "T00:00:00.000Z")
    ) {
      return res
        .status(400)
        .json({ success: false, message: "PAST_DATE_NOT_ALLOWED" });
    }

    const booking = await bookLabTest(req.user!.id, data.labTestId, date);
    return res.status(201).json({ success: true, data: booking });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ success: false, errors: error.issues });
    }
    return handleError(res, error);
  }
}

export async function createDoctorLabOrder(req: AuthRequest, res: Response) {
  try {
    const data = doctorOrderSchema.parse(req.body);
    const date = new Date(`${data.date}T00:00:00.000Z`);

    if (
      date < new Date(new Date().toISOString().slice(0, 10) + "T00:00:00.000Z")
    ) {
      return res
        .status(400)
        .json({ success: false, message: "PAST_DATE_NOT_ALLOWED" });
    }

    const booking = await doctorOrderLabTest(
      req.user!.id,
      data.patientId,
      data.labTestId,
      date,
    );

    return res.status(201).json({ success: true, data: booking });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ success: false, errors: error.issues });
    }
    return handleError(res, error);
  }
}

export async function myLabBookings(req: AuthRequest, res: Response) {
  try {
    const bookings = await getPatientLabBookings(req.user!.id);
    return res.json({ success: true, data: bookings });
  } catch (error) {
    return handleError(res, error);
  }
}

export async function allLabBookings(_req: Request, res: Response) {
  try {
    const bookings = await getAllLabBookings();
    return res.json({ success: true, data: bookings });
  } catch (error) {
    return handleError(res, error);
  }
}

export async function changeLabBookingStatus(req: Request, res: Response) {
  try {
    const data = updateSchema.parse(req.body);
    const booking = await updateLabBooking(
      req.params.id as string,
      data.status,
      data.reportUrl,
    );
    return res.json({ success: true, data: booking });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ success: false, errors: error.issues });
    }
    return handleError(res, error);
  }
}
