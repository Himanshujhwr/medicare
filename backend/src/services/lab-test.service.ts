import { prisma } from "../config/database";

export async function getLabTests() {
  return prisma.labTest.findMany({
    where: { isAvailable: true },
    orderBy: { name: "asc" },
  });
}

export async function createLabTest(data: {
  name: string;
  description?: string;
  price: number;
  duration?: string;
}) {
  return prisma.labTest.create({
    data: {
      name: data.name,
      description: data.description,
      price: data.price,
      duration: data.duration,
    },
  });
}

export async function bookLabTest(
  patientId: string,
  labTestId: string,
  date: Date,
) {
  const test = await prisma.labTest.findFirst({
    where: { id: labTestId, isAvailable: true },
  });

  if (!test) throw new Error("LAB_TEST_NOT_FOUND");

  return prisma.labBooking.create({
    data: {
      patientId,
      labTestId,
      date,
      status: "BOOKED",
    },
    include: { labTest: true },
  });
}

export async function doctorOrderLabTest(
  doctorUserId: string,
  patientId: string,
  labTestId: string,
  date: Date,
) {
  const doctor = await prisma.doctor.findUnique({
    where: { userId: doctorUserId },
  });

  if (!doctor) throw new Error("DOCTOR_PROFILE_NOT_FOUND");

  const patient = await prisma.user.findFirst({
    where: { id: patientId, role: "PATIENT" },
  });

  if (!patient) throw new Error("PATIENT_NOT_FOUND");

  const test = await prisma.labTest.findFirst({
    where: { id: labTestId, isAvailable: true },
  });

  if (!test) throw new Error("LAB_TEST_NOT_FOUND");

  return prisma.labBooking.create({
    data: {
      patientId,
      doctorId: doctor.id,
      labTestId,
      date,
      status: "BOOKED",
    },
    include: {
      labTest: true,
      patient: { select: { id: true, name: true, email: true } },
      doctor: { include: { user: { select: { name: true } } } },
    },
  });
}

export async function getPatientLabBookings(patientId: string) {
  return prisma.labBooking.findMany({
    where: { patientId },
    include: {
      labTest: true,
      doctor: { include: { user: { select: { name: true } } } },
    },
    orderBy: { date: "desc" },
  });
}

export async function getAllLabBookings() {
  return prisma.labBooking.findMany({
    include: {
      patient: { select: { id: true, name: true, email: true } },
      doctor: { include: { user: { select: { name: true } } } },
      labTest: true,
    },
    orderBy: { date: "desc" },
  });
}

export async function updateLabBooking(
  bookingId: string,
  status: "SAMPLE_COLLECTED" | "COMPLETED",
  reportUrl?: string,
) {
  const booking = await prisma.labBooking.findUnique({
    where: { id: bookingId },
  });

  if (!booking) throw new Error("LAB_BOOKING_NOT_FOUND");

  const validTransition =
    (booking.status === "BOOKED" && status === "SAMPLE_COLLECTED") ||
    (booking.status === "SAMPLE_COLLECTED" && status === "COMPLETED");

  if (!validTransition) throw new Error("INVALID_LAB_STATUS");

  if (status === "COMPLETED" && !reportUrl?.trim()) {
    throw new Error("REPORT_URL_REQUIRED");
  }

  return prisma.labBooking.update({
    where: { id: bookingId },
    data: {
      status,
      ...(status === "COMPLETED" ? { reportUrl } : {}),
    },
    include: { labTest: true },
  });
}
