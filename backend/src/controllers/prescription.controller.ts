import { Response } from "express";
import { z } from "zod";
import { Prisma } from "../generated/prisma/client";
import { prisma } from "../config/database";
import { AuthRequest } from "../middleware/auth.middleware";

const prescriptionSchema = z.object({
  diagnosis: z.string().trim().min(2, "Diagnosis is required"),
  notes: z.string().optional(),
  items: z
    .array(
      z.object({
        medicineName: z.string().trim().min(1),
        dosage: z.string().trim().min(1),
        frequency: z.string().trim().min(1),
        duration: z.string().trim().min(1),
        instructions: z.string().optional(),
      }),
    )
    .min(1, "Add at least one prescription item"),
});

export async function createPrescription(req: AuthRequest, res: Response) {
  try {
    const appointmentId = String(req.params.appointmentId);
    const parsed = prescriptionSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid prescription data",
        errors: parsed.error.flatten(),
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
        id: appointmentId,
        doctorId: doctor.id,
      },
    });

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found for this doctor",
      });
    }

    if (appointment.status !== "COMPLETED") {
      return res.status(400).json({
        success: false,
        message: "Prescriptions can only be created for completed appointments",
      });
    }

    const existing = await prisma.prescription.findUnique({
      where: { appointmentId },
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: "A prescription already exists for this appointment",
      });
    }

    const prescription = await prisma.prescription.create({
      data: {
        appointmentId,
        doctorId: doctor.id,
        patientId: appointment.patientId,
        diagnosis: parsed.data.diagnosis,
        notes: parsed.data.notes,
        items: {
          create: parsed.data.items,
        },
      },
      include: {
        items: true,
        patient: {
          select: { name: true, email: true },
        },
        appointment: {
          select: { date: true, startTime: true },
        },
      },
    });

    return res.status(201).json({
      success: true,
      message: "Prescription created successfully",
      data: prescription,
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return res.status(409).json({
        success: false,
        message: "A prescription already exists for this appointment",
      });
    }

    console.error("Create prescription error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to create prescription",
    });
  }
}

export async function getMyPrescriptions(req: AuthRequest, res: Response) {
  try {
    const prescriptions = await prisma.prescription.findMany({
      where: {
        patientId: req.user!.id,
      },
      include: {
        doctor: {
          include: {
            user: {
              select: { name: true, email: true },
            },
          },
        },
        appointment: {
          select: { date: true, startTime: true, status: true },
        },
        items: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return res.status(200).json({
      success: true,
      count: prescriptions.length,
      data: prescriptions,
    });
  } catch (error) {
    console.error("Get patient prescriptions error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch prescriptions",
    });
  }
}
