import { Prisma } from "../generated/prisma/client";
import { prisma } from "../config/database";

// Add these functions below your existing getAvailableSlots function.

interface BookAppointmentInput {
  patientId: string;
  doctorId: string;
  date: string;
  startTime: string;
  reason?: string;
}

function validateDate(dateString: string): Date {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
    throw new Error("INVALID_DATE");
  }

  const date = new Date(`${dateString}T00:00:00.000Z`);

  if (
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== dateString
  ) {
    throw new Error("INVALID_DATE");
  }

  const now = new Date();
  const todayString = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("-");

  if (dateString < todayString) {
    throw new Error("PAST_DATE");
  }

  return date;
}

function minutesToTime(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}`;
}

export async function getAvailableSlots(doctorId: string, dateString: string) {
  const date = validateDate(dateString);

  const doctor = await prisma.doctor.findFirst({
    where: {
      id: doctorId,
      isAvailable: true,
      user: {
        is: { isActive: true },
      },
    },
  });

  if (!doctor) {
    throw new Error("DOCTOR_NOT_FOUND");
  }

  const weekday = [
    "SUNDAY",
    "MONDAY",
    "TUESDAY",
    "WEDNESDAY",
    "THURSDAY",
    "FRIDAY",
    "SATURDAY",
  ][date.getUTCDay()];

  if (doctor.weeklyOff.includes(weekday)) {
    return [];
  }

  const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/;

  if (
    !timePattern.test(doctor.availableFrom) ||
    !timePattern.test(doctor.availableTo) ||
    doctor.slotDuration <= 0
  ) {
    throw new Error("INVALID_DOCTOR_SCHEDULE");
  }

  const [fromHours, fromMinutes] = doctor.availableFrom.split(":").map(Number);

  const [toHours, toMinutes] = doctor.availableTo.split(":").map(Number);

  const startMinutes = fromHours * 60 + fromMinutes;
  const endMinutes = toHours * 60 + toMinutes;

  if (startMinutes >= endMinutes) {
    throw new Error("INVALID_DOCTOR_SCHEDULE");
  }

  const existingAppointments = await prisma.appointment.findMany({
    where: {
      doctorId,
      date,
      status: { not: "CANCELLED" },
    },
    select: {
      startTime: true,
    },
  });

  const bookedSlots = new Set(
    existingAppointments.map((appointment) => appointment.startTime),
  );

  const now = new Date();
  const todayString = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("-");

  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  const availableSlots: {
    startTime: string;
    endTime: string;
  }[] = [];

  for (
    let slotStart = startMinutes;
    slotStart + doctor.slotDuration <= endMinutes;
    slotStart += doctor.slotDuration
  ) {
    const startTime = minutesToTime(slotStart);
    const endTime = minutesToTime(slotStart + doctor.slotDuration);

    if (bookedSlots.has(startTime)) {
      continue;
    }

    if (dateString === todayString && slotStart <= currentMinutes) {
      continue;
    }

    availableSlots.push({
      startTime,
      endTime,
    });
  }

  return availableSlots;
}

async function validateBookingSlot(
  doctorId: string,
  dateString: string,
  startTime: string,
  excludeAppointmentId?: string,
) {
  const date = validateDate(dateString);

  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(startTime)) {
    throw new Error("INVALID_TIME");
  }

  const doctor = await prisma.doctor.findFirst({
    where: {
      id: doctorId,
      isAvailable: true,
      user: { is: { isActive: true } },
    },
  });

  if (!doctor) {
    throw new Error("DOCTOR_NOT_FOUND");
  }

  const weekday = [
    "SUNDAY",
    "MONDAY",
    "TUESDAY",
    "WEDNESDAY",
    "THURSDAY",
    "FRIDAY",
    "SATURDAY",
  ][date.getUTCDay()];

  if (doctor.weeklyOff.includes(weekday)) {
    throw new Error("DOCTOR_WEEKLY_OFF");
  }

  const start = doctor.availableFrom.split(":").map(Number);
  const finish = doctor.availableTo.split(":").map(Number);
  const slotStart = start[0] * 60 + start[1];
  const slotEnd = finish[0] * 60 + finish[1];
  const requestedStart =
    Number(startTime.slice(0, 2)) * 60 + Number(startTime.slice(3, 5));

  const requestedEnd = requestedStart + doctor.slotDuration;

  if (
    requestedStart < slotStart ||
    requestedEnd > slotEnd ||
    (requestedStart - slotStart) % doctor.slotDuration !== 0
  ) {
    throw new Error("OUTSIDE_DOCTOR_HOURS");
  }

  const now = new Date();
  const todayString = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("-");

  if (dateString === todayString) {
    const currentMinutes = now.getHours() * 60 + now.getMinutes();
    if (requestedStart <= currentMinutes) {
      throw new Error("PAST_TIME");
    }
  }

  const existing = await prisma.appointment.findFirst({
    where: {
      doctorId,
      date,
      startTime,
      status: { not: "CANCELLED" },
      ...(excludeAppointmentId ? { id: { not: excludeAppointmentId } } : {}),
    },
  });

  if (existing) {
    throw new Error("SLOT_ALREADY_BOOKED");
  }

  return {
    date,
    endTime: minutesToTime(requestedEnd),
  };
}

export async function bookAppointment(data: BookAppointmentInput) {
  const { date, endTime } = await validateBookingSlot(
    data.doctorId,
    data.date,
    data.startTime,
  );

  return prisma.appointment.create({
    data: {
      patientId: data.patientId,
      doctorId: data.doctorId,
      date,
      startTime: data.startTime,
      endTime,
      reason: data.reason,
      status: "BOOKED",
    },
    include: {
      doctor: {
        include: {
          user: { select: { name: true } },
        },
      },
    },
  });
}

export async function getPatientAppointments(patientId: string) {
  return prisma.appointment.findMany({
    where: { patientId },
    include: {
      doctor: {
        include: {
          user: { select: { name: true } },
        },
      },
      prescription: true,
    },
    orderBy: [{ date: "desc" }, { startTime: "desc" }],
  });
}

export async function cancelAppointment(
  appointmentId: string,
  patientId: string,
) {
  const appointment = await prisma.appointment.findFirst({
    where: { id: appointmentId, patientId },
  });

  if (!appointment) {
    throw new Error("APPOINTMENT_NOT_FOUND");
  }

  if (appointment.status !== "BOOKED") {
    throw new Error("APPOINTMENT_NOT_CANCELLABLE");
  }

  return prisma.appointment.update({
    where: { id: appointmentId },
    data: { status: "CANCELLED" },
  });
}

export async function rescheduleAppointment(
  appointmentId: string,
  patientId: string,
  newDate: string,
  newStartTime: string,
) {
  const appointment = await prisma.appointment.findFirst({
    where: { id: appointmentId, patientId },
  });

  if (!appointment) {
    throw new Error("APPOINTMENT_NOT_FOUND");
  }

  if (appointment.status !== "BOOKED") {
    throw new Error("APPOINTMENT_NOT_RESCHEDULABLE");
  }

  const { date, endTime } = await validateBookingSlot(
    appointment.doctorId,
    newDate,
    newStartTime,
    appointmentId,
  );

  return prisma.appointment.update({
    where: { id: appointmentId },
    data: {
      date,
      startTime: newStartTime,
      endTime,
    },
  });
}
