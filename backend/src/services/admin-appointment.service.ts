import { Prisma } from "../generated/prisma/client";
import { prisma } from "../config/database";

type AdminAppointmentOptions = {
  search?: string;
  status?: string;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  limit?: number;
};

function parseDate(value?: string, endOfDay = false) {
  if (!value) return undefined;

  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new Error("INVALID_DATE_FILTER");
  }

  const date = new Date(
    `${value}T${endOfDay ? "23:59:59.999" : "00:00:00.000"}Z`,
  );

  if (
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== value
  ) {
    throw new Error("INVALID_DATE_FILTER");
  }

  return date;
}

export async function getAdminAppointments(
  options: AdminAppointmentOptions = {},
) {
  const page = Math.max(1, Number(options.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(options.limit) || 10));

  const search = options.search?.trim();
  const status = options.status?.toUpperCase();

  const dateFrom = parseDate(options.dateFrom);
  const dateTo = parseDate(options.dateTo, true);

  if (dateFrom && dateTo && dateFrom > dateTo) {
    throw new Error("INVALID_DATE_RANGE");
  }

  const where: Prisma.AppointmentWhereInput = {};

  if (status && status !== "ALL") {
    if (!["BOOKED", "COMPLETED", "CANCELLED", "NO_SHOW"].includes(status)) {
      throw new Error("INVALID_APPOINTMENT_STATUS");
    }

    where.status = status as Prisma.AppointmentWhereInput["status"];
  }

  if (dateFrom || dateTo) {
    where.date = {
      ...(dateFrom ? { gte: dateFrom } : {}),
      ...(dateTo ? { lte: dateTo } : {}),
    };
  }

  // Appointment.patient is directly related to User.
  if (search) {
    where.OR = [
      {
        patient: {
          is: {
            name: {
              contains: search,
              mode: "insensitive",
            },
          },
        },
      },
      {
        patient: {
          is: {
            email: {
              contains: search,
              mode: "insensitive",
            },
          },
        },
      },
      {
        doctor: {
          is: {
            user: {
              is: {
                name: {
                  contains: search,
                  mode: "insensitive",
                },
              },
            },
          },
        },
      },
      {
        reason: {
          contains: search,
          mode: "insensitive",
        },
      },
    ];
  }

  const [appointments, total] = await Promise.all([
    prisma.appointment.findMany({
      where,
      include: {
        patient: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
          },
        },
        doctor: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        },
      },
      orderBy: [{ date: "desc" }, { startTime: "desc" }],
      skip: (page - 1) * limit,
      take: limit,
    }),

    prisma.appointment.count({ where }),
  ]);

  // Keep the response shape expected by AdminAppointments.tsx.
  const data = appointments.map((appointment) => ({
    ...appointment,
    patient: {
      id: appointment.patient.id,
      user: {
        id: appointment.patient.id,
        name: appointment.patient.name,
        email: appointment.patient.email,
        phone: appointment.patient.phone,
      },
    },
  }));

  return {
    appointments: data,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

export async function cancelAdminAppointment(appointmentId: string) {
  const appointment = await prisma.appointment.findUnique({
    where: { id: appointmentId },
  });

  if (!appointment) {
    throw new Error("APPOINTMENT_NOT_FOUND");
  }

  if (appointment.status !== "BOOKED") {
    throw new Error("APPOINTMENT_NOT_CANCELLABLE");
  }

  return prisma.appointment.update({
    where: { id: appointmentId },
    data: {
      status: "CANCELLED",
    },
  });
}
