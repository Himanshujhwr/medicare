import { Request, Response } from "express";
import { Prisma } from "../generated/prisma/client";
import { z } from "zod";
import { createDoctor } from "../services/doctor.service";
import { prisma } from "../config/database";

const doctorSchema = z
  .object({
    name: z.string().trim().min(2).max(100),
    email: z
      .string()
      .trim()
      .email()
      .transform((v) => v.toLowerCase()),
    password: z.string().min(8).max(72),
    phone: z.string().regex(/^[6-9]\d{9}$/),
    specialization: z.string().trim().min(2).max(100),
    qualification: z.string().trim().min(2).max(150),
    experience: z.coerce.number().int().min(0).max(60),
    consultationFee: z.coerce.number().positive(),
    bio: z.string().max(1000).optional(),
    availableFrom: z
      .string()
      .regex(/^([01]\d|2[0-3]):[0-5]\d$/)
      .optional(),
    availableTo: z
      .string()
      .regex(/^([01]\d|2[0-3]):[0-5]\d$/)
      .optional(),
    slotDuration: z.coerce.number().int().min(10).max(120).optional(),
  })
  .refine(
    (data) => {
      if (data.availableFrom && data.availableTo) {
        return data.availableFrom < data.availableTo;
      }
      return true;
    },
    {
      message: "Available-to time must be later than available-from time",
      path: ["availableTo"],
    },
  );

export async function addDoctor(req: Request, res: Response) {
  try {
    const data = doctorSchema.parse(req.body);

    const doctor = await createDoctor(data);

    return res.status(201).json({
      success: true,
      message: "Doctor created successfully",
      data: doctor,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: error.issues,
      });
    }

    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return res.status(409).json({
        success: false,
        message: "Email or phone number is already registered",
      });
    }

    console.error("Create doctor error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create doctor",
    });
  }
}

interface DoctorSearchInput {
  search?: string;
  specialization?: string;
  page: number;
  limit: number;
}

export async function getDoctors(filters: DoctorSearchInput) {
  const { search, specialization, page, limit } = filters;

  const where = {
    isAvailable: true,
    user: {
      is: {
        isActive: true,
        ...(search
          ? {
              name: {
                contains: search,
                mode: "insensitive" as const,
              },
            }
          : {}),
      },
    },
    ...(specialization
      ? {
          specialization: {
            contains: specialization,
            mode: "insensitive" as const,
          },
        }
      : {}),
  };

  const [doctors, total] = await prisma.$transaction([
    prisma.doctor.findMany({
      where,
      select: {
        id: true,
        specialization: true,
        qualification: true,
        experience: true,
        consultationFee: true,
        bio: true,
        availableFrom: true,
        availableTo: true,
        slotDuration: true,
        user: {
          select: {
            name: true,
          },
        },
      },
      orderBy: [{ experience: "desc" }, { createdAt: "desc" }],
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.doctor.count({ where }),
  ]);

  return {
    doctors,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
}

export async function getDoctorById(doctorId: string) {
  return prisma.doctor.findFirst({
    where: {
      id: doctorId,
      isAvailable: true,
      user: {
        is: {
          isActive: true,
        },
      },
    },
    select: {
      id: true,
      specialization: true,
      qualification: true,
      experience: true,
      consultationFee: true,
      bio: true,
      availableFrom: true,
      availableTo: true,
      slotDuration: true,
      user: {
        select: {
          name: true,
          email: true,
        },
      },
    },
  });
}
