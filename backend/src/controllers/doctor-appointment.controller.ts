import { Response } from "express";
import { prisma } from "../config/database";
import { AuthRequest } from "../middleware/auth.middleware";

export async function getDoctorQueue(req: AuthRequest, res: Response) {
  try {
    const doctor = await prisma.doctor.findUnique({
      where: { userId: req.user!.id },
    });

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor profile not found",
      });
    }

    // Date filtering is optional.
    // Without a date, return all appointments for this doctor.
    let dateFilter: Date | undefined;

    if (typeof req.query.date === "string") {
      const dateParam = req.query.date;

      if (!/^\d{4}-\d{2}-\d{2}$/.test(dateParam)) {
        return res.status(400).json({
          success: false,
          message: "Date must be in YYYY-MM-DD format",
        });
      }

      dateFilter = new Date(`${dateParam}T00:00:00.000Z`);

      if (
        Number.isNaN(dateFilter.getTime()) ||
        dateFilter.toISOString().slice(0, 10) !== dateParam
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid date",
        });
      }
    }

    const appointments = await prisma.appointment.findMany({
      where: {
        doctorId: doctor.id,
        ...(dateFilter ? { date: dateFilter } : {}),
        status: {
          in: ["BOOKED", "COMPLETED", "NO_SHOW"],
        },
      },
      include: {
        patient: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
          },
        },
        prescription: true,
      },
      orderBy: [{ date: "asc" }, { startTime: "asc" }],
    });

    return res.status(200).json({
      success: true,
      count: appointments.length,
      data: appointments,
    });
  } catch (error) {
    console.error("Get doctor queue error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch doctor appointment queue",
    });
  }
}

export async function updateDoctorAppointmentStatus(
  req: AuthRequest,
  res: Response,
) {
  try {
    const id = String(req.params.id);
    const { status } = req.body;

    if (!["COMPLETED", "NO_SHOW"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be COMPLETED or NO_SHOW",
      });
    }

    const doctor = await prisma.doctor.findUnique({
      where: { userId: req.user!.id },
    });

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor profile not found",
      });
    }

    const appointment = await prisma.appointment.findFirst({
      where: {
        id,
        doctorId: doctor.id,
      },
    });

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found for this doctor",
      });
    }

    if (appointment.status !== "BOOKED") {
      return res.status(400).json({
        success: false,
        message: "Only booked appointments can be updated",
      });
    }

    const updatedAppointment = await prisma.appointment.update({
      where: { id },
      data: { status },
      include: {
        patient: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
          },
        },
      },
    });

    return res.status(200).json({
      success: true,
      message: `Appointment marked as ${status}`,
      data: updatedAppointment,
    });
  } catch (error) {
    console.error("Update appointment status error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update appointment status",
    });
  }
}
