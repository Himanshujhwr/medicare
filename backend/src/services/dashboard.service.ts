import { prisma } from "../config/database";

// Get today's date range
function getTodayRange() {
  const start = new Date();
  start.setHours(0, 0, 0, 0);

  const end = new Date(start);
  end.setDate(end.getDate() + 1);

  return { gte: start, lt: end };
}

// ============================================
// PATIENT DASHBOARD
// ============================================

export async function getPatientDashboard(patientId: string) {
  const today = getTodayRange();

  const [
    upcomingAppointments,
    completedAppointments,
    totalPrescriptions,
    recentOrders,
    recentLabBookings,
  ] = await Promise.all([
    // Upcoming patient appointments
    prisma.appointment.findMany({
      where: {
        patientId,
        status: "BOOKED",
        date: { gte: today.gte },
      },
      include: {
        doctor: {
          include: {
            user: {
              select: { name: true },
            },
          },
        },
      },
      orderBy: [{ date: "asc" }, { startTime: "asc" }],
      take: 5,
    }),

    // Completed appointments
    prisma.appointment.count({
      where: {
        patientId,
        status: "COMPLETED",
      },
    }),

    // Prescriptions
    prisma.prescription.count({
      where: { patientId },
    }),

    // Recent medicine orders
    prisma.order.findMany({
      where: { patientId },
      orderBy: { createdAt: "desc" },
      take: 5,
      include: {
        items: {
          include: { medicine: true },
        },
      },
    }),

    // Recent lab bookings
    prisma.labBooking.findMany({
      where: { patientId },
      include: {
        labTest: true,
        doctor: {
          include: {
            user: {
              select: { name: true },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
  ]);

  return {
    summary: {
      upcomingAppointments: upcomingAppointments.length,
      completedAppointments,
      totalPrescriptions,
      totalOrders: recentOrders.length,
      totalLabBookings: recentLabBookings.length,
    },
    upcomingAppointments,
    recentOrders,
    recentLabBookings,
  };
}

// ============================================
// DOCTOR DASHBOARD
// ============================================

export async function getDoctorDashboard(userId: string) {
  const doctor = await prisma.doctor.findUnique({
    where: { userId },
    include: {
      user: {
        select: { name: true },
      },
    },
  });

  if (!doctor) {
    throw new Error("DOCTOR_PROFILE_NOT_FOUND");
  }

  const today = getTodayRange();

  const [
    todayAppointments,
    completedAppointments,
    totalAppointments,
    totalPrescriptions,
  ] = await Promise.all([
    // Today's appointments
    prisma.appointment.findMany({
      where: {
        doctorId: doctor.id,
        date: today,
      },
      include: {
        patient: {
          select: {
            id: true,
            name: true,
            phone: true,
          },
        },
        prescription: true,
      },
      orderBy: { startTime: "asc" },
    }),

    // Completed appointments
    prisma.appointment.count({
      where: {
        doctorId: doctor.id,
        status: "COMPLETED",
      },
    }),

    // Total appointments
    prisma.appointment.count({
      where: { doctorId: doctor.id },
    }),

    // Total prescriptions
    prisma.prescription.count({
      where: { doctorId: doctor.id },
    }),
  ]);

  return {
    doctor: {
      id: doctor.id,
      name: doctor.user.name,
      specialization: doctor.specialization,
    },

    summary: {
      todayAppointments: todayAppointments.length,
      completedAppointments,
      totalAppointments,
      totalPrescriptions,
    },

    todayAppointments,
  };
}

// ============================================
// ADMIN DASHBOARD
// ============================================

export async function getAdminDashboard() {
  const today = getTodayRange();

  // Last seven days, including today
  const sevenDaysAgo = new Date(today.gte);
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);

  const [
    totalPatients,
    totalDoctors,
    todayAppointments,
    totalAppointments,
    completedAppointments,
    orderRevenue,
    completedConsultations,
    recentAppointments,
    lowStockMedicines,
    recentRegistrations,
    appointmentsLastSevenDays,
    departmentPatientAppointments,
  ] = await Promise.all([
    // Active patients
    prisma.user.count({
      where: {
        role: "PATIENT",
        isActive: true,
      },
    }),

    // Active doctors
    prisma.doctor.count({
      where: {
        isAvailable: true,
        user: { isActive: true },
      },
    }),

    // Today's appointments
    prisma.appointment.count({
      where: { date: today },
    }),

    // All appointments
    prisma.appointment.count(),

    // Completed appointments
    prisma.appointment.count({
      where: { status: "COMPLETED" },
    }),

    // Medicine order revenue
    prisma.order.aggregate({
      where: {
        status: {
          in: ["PROCESSING", "FULFILLED"],
        },
      },
      _sum: {
        total: true,
      },
    }),

    // Completed consultation revenue
    prisma.appointment.findMany({
      where: { status: "COMPLETED" },
      include: {
        doctor: {
          select: {
            consultationFee: true,
          },
        },
      },
    }),

    // Recent appointments
    prisma.appointment.findMany({
      take: 8,
      orderBy: { createdAt: "desc" },
      include: {
        patient: {
          select: { name: true },
        },
        doctor: {
          include: {
            user: {
              select: { name: true },
            },
          },
        },
      },
    }),

    // Low stock medicines
    prisma.medicine.findMany({
      where: {
        isDeleted: false,
        stock: { lt: 10 },
      },
      orderBy: { stock: "asc" },
      take: 10,
    }),

    // Recent patient registrations
    prisma.user.findMany({
      where: { role: "PATIENT" },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
      take: 8,
    }),

    // Appointments during the last seven days
    prisma.appointment.findMany({
      where: {
        date: {
          gte: sevenDaysAgo,
          lt: today.lt,
        },
      },
      select: {
        date: true,
      },
    }),

    // Patient appointments by doctor specialization
    prisma.appointment.findMany({
      select: {
        patientId: true,
        doctor: {
          select: {
            specialization: true,
          },
        },
      },
    }),
  ]);

  // Calculate consultation revenue
  const consultationTotal = completedConsultations.reduce(
    (sum, appointment) => sum + Number(appointment.doctor.consultationFee),
    0,
  );

  // Calculate medicine revenue
  const medicineTotal = Number(orderRevenue._sum.total ?? 0);

  // Prepare seven-day appointment chart
  const dailyCounts = new Map<string, number>();

  for (let i = 0; i < 7; i++) {
    const date = new Date(sevenDaysAgo);
    date.setDate(date.getDate() + i);

    const dateKey = date.toISOString().slice(0, 10);
    dailyCounts.set(dateKey, 0);
  }

  for (const appointment of appointmentsLastSevenDays) {
    const dateKey = appointment.date.toISOString().slice(0, 10);

    dailyCounts.set(dateKey, (dailyCounts.get(dateKey) ?? 0) + 1);
  }

  const appointmentsChart = Array.from(dailyCounts, ([date, appointments]) => ({
    date,
    appointments,
  }));

  // Calculate unique patients by department
  const departmentMap = new Map<string, Set<string>>();

  for (const appointment of departmentPatientAppointments) {
    const department = appointment.doctor.specialization || "Other";

    if (!departmentMap.has(department)) {
      departmentMap.set(department, new Set<string>());
    }

    departmentMap.get(department)!.add(appointment.patientId);
  }

  const patientsByDepartment = Array.from(
    departmentMap,
    ([department, patients]) => ({
      department,
      patients: patients.size,
    }),
  );

  // Final admin dashboard response
  return {
    summary: {
      totalPatients,
      totalDoctors,
      todayAppointments,
      totalAppointments,
      completedAppointments,
      revenue: consultationTotal + medicineTotal,
      consultationRevenue: consultationTotal,
      medicineRevenue: medicineTotal,
    },

    charts: {
      appointmentsLastSevenDays: appointmentsChart,
      patientsByDepartment,
    },

    recentAppointments,
    lowStockMedicines,
    recentRegistrations,
  };
}
