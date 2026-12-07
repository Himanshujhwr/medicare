import { prisma } from "../config/database";

interface DoctorListOptions {
  search?: string;
  status?: "ALL" | "ACTIVE" | "INACTIVE";
  page?: number;
  limit?: number;
}

export async function getAdminDoctors(options: DoctorListOptions = {}) {
  const page = Math.max(1, options.page ?? 1);
  const limit = Math.min(50, Math.max(1, options.limit ?? 10));
  const skip = (page - 1) * limit;

  const where: any = {
    ...(options.status === "ACTIVE"
      ? { isAvailable: true, user: { isActive: true } }
      : options.status === "INACTIVE"
        ? {
            OR: [{ isAvailable: false }, { user: { isActive: false } }],
          }
        : {}),
    ...(options.search
      ? {
          OR: [
            {
              specialization: {
                contains: options.search,
                mode: "insensitive",
              },
            },
            {
              qualification: {
                contains: options.search,
                mode: "insensitive",
              },
            },
            {
              user: {
                is: {
                  OR: [
                    {
                      name: {
                        contains: options.search,
                        mode: "insensitive",
                      },
                    },
                    {
                      email: {
                        contains: options.search,
                        mode: "insensitive",
                      },
                    },
                  ],
                },
              },
            },
          ],
        }
      : {}),
  };

  const [doctors, total] = await Promise.all([
    prisma.doctor.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            isActive: true,
            createdAt: true,
          },
        },
        _count: {
          select: { appointments: true },
        },
      },
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
    }),
    prisma.doctor.count({ where }),
  ]);

  return {
    doctors: doctors.map((doctor) => ({
      id: doctor.id,
      name: doctor.user.name,
      email: doctor.user.email,
      phone: doctor.user.phone,
      specialization: doctor.specialization,
      qualification: doctor.qualification,
      experience: doctor.experience,
      consultationFee: Number(doctor.consultationFee),
      bio: doctor.bio,
      availableFrom: doctor.availableFrom,
      availableTo: doctor.availableTo,
      slotDuration: doctor.slotDuration,
      weeklyOff: doctor.weeklyOff,
      isAvailable: doctor.isAvailable,
      isActive: doctor.user.isActive,
      totalAppointments: doctor._count.appointments,
      createdAt: doctor.createdAt,
    })),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

export async function updateDoctorStatus(doctorId: string, isActive: boolean) {
  const doctor = await prisma.doctor.findUnique({
    where: { id: doctorId },
    select: { id: true, userId: true },
  });

  if (!doctor) {
    throw new Error("DOCTOR_NOT_FOUND");
  }

  return prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: doctor.userId },
      data: { isActive },
    });

    return tx.doctor.update({
      where: { id: doctorId },
      data: { isAvailable: isActive },
      include: {
        user: {
          select: {
            name: true,
            email: true,
            isActive: true,
          },
        },
      },
    });
  });
}
