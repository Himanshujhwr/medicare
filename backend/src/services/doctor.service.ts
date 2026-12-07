import bcrypt from "bcryptjs";
import { prisma } from "../config/database";

interface CreateDoctorInput {
  name: string;
  email: string;
  password: string;
  phone: string;
  specialization: string;
  qualification: string;
  experience: number;
  consultationFee: number;
  bio?: string;
  availableFrom?: string;
  availableTo?: string;
  slotDuration?: number;
}

interface DoctorSearchInput {
  search?: string;
  specialization?: string;
  page: number;
  limit: number;
}

// Create doctor account
export async function createDoctor(data: CreateDoctorInput) {
  const hashedPassword = await bcrypt.hash(data.password, 12);

  return prisma.user.create({
    data: {
      name: data.name,
      email: data.email,
      password: hashedPassword,
      phone: data.phone,
      role: "DOCTOR",
      doctor: {
        create: {
          specialization: data.specialization,
          qualification: data.qualification,
          experience: data.experience,
          consultationFee: data.consultationFee,
          bio: data.bio,
          availableFrom: data.availableFrom ?? "09:00",
          availableTo: data.availableTo ?? "17:00",
          slotDuration: data.slotDuration ?? 30,
        },
      },
    },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      role: true,
      doctor: true,
    },
  });
}

// Search and list doctors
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

// Get individual doctor profile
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
