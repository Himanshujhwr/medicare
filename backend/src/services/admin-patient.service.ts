import { prisma } from "../config/database";

type PatientOptions = {
  search?: string;
  status?: string;
  page?: number;
  limit?: number;
};

export async function getAdminPatients(options: PatientOptions = {}) {
  const page = Math.max(1, Number(options.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(options.limit) || 10));

  const search = options.search?.trim();
  const status = options.status?.toUpperCase();

  // Build filters for the related User model
  const userFilter: Record<string, any> = {};

  if (search) {
    userFilter.OR = [
      {
        name: {
          contains: search,
          mode: "insensitive",
        },
      },
      {
        email: {
          contains: search,
          mode: "insensitive",
        },
      },
      {
        phone: {
          contains: search,
        },
      },
    ];
  }

  if (status === "ACTIVE") {
    userFilter.isActive = true;
  } else if (status === "INACTIVE") {
    userFilter.isActive = false;
  }

  const where = {
    user: {
      is: userFilter,
    },
  };

  // Fetch patients and total count
  const [patients, total] = await Promise.all([
    prisma.patient.findMany({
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
      },
      orderBy: {
        user: {
          createdAt: "desc",
        },
      },
      skip: (page - 1) * limit,
      take: limit,
    }),

    prisma.patient.count({
      where,
    }),
  ]);

  // Calculate appointment counts separately
  const data = await Promise.all(
    patients.map(async (patient) => {
      const appointmentCount = await prisma.appointment.count({
        where: {
          patientId: patient.id,
        },
      });

      return {
        id: patient.id,
        userId: patient.user.id,
        name: patient.user.name,
        email: patient.user.email,
        phone: patient.user.phone,
        isActive: patient.user.isActive,
        createdAt: patient.user.createdAt,
        appointmentCount,
      };
    }),
  );

  return {
    patients: data,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

// Activate or deactivate a patient account
export async function updateAdminPatientStatus(
  patientId: string,
  isActive: boolean,
) {
  const patient = await prisma.patient.findUnique({
    where: {
      id: patientId,
    },
    select: {
      id: true,
      userId: true,
    },
  });

  if (!patient) {
    throw new Error("Patient not found");
  }

  const updatedUser = await prisma.user.update({
    where: {
      id: patient.userId,
    },
    data: {
      isActive,
    },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      isActive: true,
    },
  });

  return {
    id: patient.id,
    user: updatedUser,
  };
}
