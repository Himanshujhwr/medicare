import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

async function main() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is not configured");

  const adapter = new PrismaPg({ connectionString });
  const prisma = new PrismaClient({ adapter });

  try {
    const hash = (password: string) => bcrypt.hash(password, 12);

    // --------------------------------------------------
    // 1. ADMIN AND PHARMACIST
    // --------------------------------------------------

    const specialUsers = [
      {
        name: "MediCare Admin",
        email: "admin@medicare.in",
        password: "admin123",
        phone: "9876500001",
        role: "ADMIN" as const,
      },
      {
        name: "MediCare Pharmacy",
        email: "pharma@medicare.in",
        password: "pharma123",
        phone: "9876500004",
        role: "PHARMACIST" as const,
      },
    ];

    for (const u of specialUsers) {
      await prisma.user.upsert({
        where: { email: u.email },
        update: { name: u.name, role: u.role, isActive: true },
        create: {
          name: u.name,
          email: u.email,
          password: await hash(u.password),
          phone: u.phone,
          role: u.role,
        },
      });
    }

    // --------------------------------------------------
    // 2. SIX DOCTORS
    // --------------------------------------------------

    const doctors = [
      {
        name: "Dr. Arjun Rao",
        email: "dr.rao@medicare.in",
        phone: "9876500002",
        specialization: "Cardiology",
        qualification: "MBBS, MD Cardiology",
        experience: 14,
        fee: 800,
        bio: "Experienced cardiologist providing comprehensive heart care.",
      },
      {
        name: "Dr. Himanshu Jhanwar",
        email: "himanshu.jhanwar@medicare.in",
        phone: "9001012345",
        specialization: "Dermatology",
        qualification: "MBBS, MD Dermatology",
        experience: 10,
        fee: 650,
        bio: "Specialist in clinical and medical dermatology.",
      },
      {
        name: "Dr. Rohan Mehta",
        email: "rohan.mehta@medicare.in",
        phone: "9876500012",
        specialization: "Pediatrics",
        qualification: "MBBS, MD Pediatrics",
        experience: 9,
        fee: 600,
        bio: "Provides healthcare for infants and children.",
      },
      {
        name: "Dr. Ananya Verma",
        email: "ananya.verma@medicare.in",
        phone: "9876500013",
        specialization: "Orthopedics",
        qualification: "MBBS, MS Orthopedics",
        experience: 12,
        fee: 750,
        bio: "Specialist in bone and joint conditions.",
      },
      {
        name: "Dr. Kabir Malhotra",
        email: "kabir.malhotra@medicare.in",
        phone: "9876500014",
        specialization: "General Medicine",
        qualification: "MBBS, MD General Medicine",
        experience: 8,
        fee: 500,
        bio: "Provides primary and general medical care.",
      },
      {
        name: "Dr. Isha Nair",
        email: "isha.nair@medicare.in",
        phone: "9876500015",
        specialization: "Neurology",
        qualification: "MBBS, DM Neurology",
        experience: 11,
        fee: 900,
        bio: "Specialist in neurological assessment and treatment.",
      },
    ];

    const doctorIds: string[] = [];

    for (const d of doctors) {
      const user = await prisma.user.upsert({
        where: { email: d.email },
        update: { name: d.name, role: "DOCTOR", isActive: true },
        create: {
          name: d.name,
          email: d.email,
          password: await hash("doctor123"),
          phone: d.phone,
          role: "DOCTOR",
        },
      });

      const profile = await prisma.doctor.upsert({
        where: { userId: user.id },
        update: {
          specialization: d.specialization,
          qualification: d.qualification,
          experience: d.experience,
          consultationFee: d.fee,
          bio: d.bio,
          availableFrom: "09:00",
          availableTo: "17:00",
          slotDuration: 30,
          weeklyOff: ["SUNDAY"],
          isAvailable: true,
        },
        create: {
          userId: user.id,
          specialization: d.specialization,
          qualification: d.qualification,
          experience: d.experience,
          consultationFee: d.fee,
          bio: d.bio,
          availableFrom: "09:00",
          availableTo: "17:00",
          slotDuration: 30,
          weeklyOff: ["SUNDAY"],
          isAvailable: true,
        },
      });

      doctorIds.push(profile.id);
    }

    // --------------------------------------------------
    // 3. NINE PATIENTS
    // --------------------------------------------------

    const patients = [
      {
        name: "Priya Sharma",
        email: "priya@medicare.in",
        phone: "9876500003",
        age: 24,
        gender: "Female",
        bloodGroup: "B+",
        address: "Sector 14, Gurgaon",
      },
      {
        name: "Aarav Gupta",
        email: "aarav.gupta@medicare.in",
        phone: "9876500021",
        age: 29,
        gender: "Male",
        bloodGroup: "O+",
        address: "Civil Lines, Jaipur",
      },
      {
        name: "Diya Singh",
        email: "diya.singh@medicare.in",
        phone: "9876500022",
        age: 22,
        gender: "Female",
        bloodGroup: "A+",
        address: "Model Town, Delhi",
      },
      {
        name: "Vivaan Patel",
        email: "vivaan.patel@medicare.in",
        phone: "9876500023",
        age: 35,
        gender: "Male",
        bloodGroup: "AB+",
        address: "Satellite, Ahmedabad",
      },
      {
        name: "Ananya Joshi",
        email: "ananya.joshi@medicare.in",
        phone: "9876500024",
        age: 27,
        gender: "Female",
        bloodGroup: "O-",
        address: "Vaishali Nagar, Jaipur",
      },
      {
        name: "Reyansh Kumar",
        email: "reyansh.kumar@medicare.in",
        phone: "9876500025",
        age: 41,
        gender: "Male",
        bloodGroup: "B-",
        address: "Indirapuram, Ghaziabad",
      },
      {
        name: "Saanvi Reddy",
        email: "saanvi.reddy@medicare.in",
        phone: "9876500026",
        age: 31,
        gender: "Female",
        bloodGroup: "A-",
        address: "Madhapur, Hyderabad",
      },
      {
        name: "Aditya Jain",
        email: "aditya.jain@medicare.in",
        phone: "9876500027",
        age: 26,
        gender: "Male",
        bloodGroup: "O+",
        address: "Vijay Nagar, Indore",
      },
      {
        name: "Kavya Iyer",
        email: "kavya.iyer@medicare.in",
        phone: "9876500028",
        age: 38,
        gender: "Female",
        bloodGroup: "AB-",
        address: "Anna Nagar, Chennai",
      },
    ];

    const patientIds: string[] = [];

    for (const p of patients) {
      const user = await prisma.user.upsert({
        where: { email: p.email },
        update: { name: p.name, role: "PATIENT", isActive: true },
        create: {
          name: p.name,
          email: p.email,
          password: await hash("patient123"),
          phone: p.phone,
          role: "PATIENT",
        },
      });

      const profile = await prisma.patient.upsert({
        where: { userId: user.id },
        update: {
          age: p.age,
          gender: p.gender,
          bloodGroup: p.bloodGroup,
          address: p.address,
        },
        create: {
          userId: user.id,
          age: p.age,
          gender: p.gender,
          bloodGroup: p.bloodGroup,
          address: p.address,
        },
      });

      patientIds.push(user.id);
    }

    console.log("Users and profiles seeded.");

    // --------------------------------------------------
    // 4. EIGHTEEN MEDICINES
    // --------------------------------------------------

    const medicines = [
      [
        "Paracetamol 500mg",
        "Pain and fever relief",
        "Analgesic",
        "MediPharm",
        30,
        50,
        730,
      ],
      [
        "Cetirizine 10mg",
        "Allergy relief",
        "Antihistamine",
        "HealthPlus",
        15,
        5,
        600,
      ],
      [
        "Azithromycin 500mg",
        "Antibiotic medicine",
        "Antibiotic",
        "MediPharm",
        85,
        0,
        500,
      ],
      [
        "Vitamin C 500mg",
        "Vitamin C supplement",
        "Supplement",
        "NutriCare",
        40,
        75,
        800,
      ],
      [
        "Omeprazole 20mg",
        "Reduces stomach acid",
        "Antacid",
        "Wellness Labs",
        55,
        42,
        700,
      ],
      [
        "Metformin 500mg",
        "Blood glucose management",
        "Antidiabetic",
        "CareMed",
        25,
        100,
        900,
      ],
      [
        "Atorvastatin 10mg",
        "Cholesterol management",
        "Cardiovascular",
        "CareMed",
        65,
        32,
        850,
      ],
      [
        "Amlodipine 5mg",
        "Blood pressure management",
        "Cardiovascular",
        "MediPharm",
        22,
        8,
        750,
      ],
      [
        "ORS Sachet",
        "Oral rehydration salts",
        "Electrolyte",
        "LifeCare",
        20,
        120,
        950,
      ],
      [
        "Pantoprazole 40mg",
        "Reduces stomach acid",
        "Antacid",
        "HealthPlus",
        48,
        60,
        780,
      ],
      [
        "Montelukast 10mg",
        "Allergy management",
        "Antihistamine",
        "Wellness Labs",
        72,
        25,
        650,
      ],
      [
        "Ibuprofen 400mg",
        "Pain and inflammation relief",
        "Analgesic",
        "MediPharm",
        35,
        45,
        720,
      ],
      [
        "Calcium + D3",
        "Calcium and vitamin D supplement",
        "Supplement",
        "NutriCare",
        95,
        38,
        900,
      ],
      [
        "Cough Syrup 100ml",
        "Cough relief",
        "Cough and Cold",
        "LifeCare",
        90,
        18,
        500,
      ],
      [
        "Levocetirizine 5mg",
        "Allergy relief",
        "Antihistamine",
        "HealthPlus",
        28,
        3,
        800,
      ],
      [
        "Amoxicillin 500mg",
        "Antibiotic medicine",
        "Antibiotic",
        "CareMed",
        68,
        40,
        650,
      ],
      [
        "Vitamin B12",
        "Vitamin B12 supplement",
        "Supplement",
        "NutriCare",
        110,
        0,
        850,
      ],
      [
        "Diclofenac Gel 30g",
        "Topical pain relief",
        "Pain Relief",
        "LifeCare",
        75,
        22,
        700,
      ],
    ] as const;

    for (const [
      name,
      description,
      category,
      manufacturer,
      price,
      stock,
      expiryDays,
    ] of medicines) {
      const expiryDate = new Date();
      expiryDate.setDate(expiryDate.getDate() + expiryDays);

      const existing = await prisma.medicine.findFirst({
        where: { name, isDeleted: false },
      });

      if (existing) {
        await prisma.medicine.update({
          where: { id: existing.id },
          data: {
            description,
            category,
            manufacturer,
            price,
            stock,
            expiryDate,
          },
        });
      } else {
        await prisma.medicine.create({
          data: {
            name,
            description,
            category,
            manufacturer,
            price,
            stock,
            expiryDate,
          },
        });
      }
    }

    console.log("Medicines seeded.");

    // --------------------------------------------------
    // 5. EIGHT LAB TESTS
    // --------------------------------------------------

    const labTests = [
      [
        "Complete Blood Count (CBC)",
        "Measures blood cells and haemoglobin.",
        450,
        "Same day",
      ],
      [
        "Lipid Profile",
        "Measures cholesterol and triglycerides.",
        600,
        "24 hours",
      ],
      ["HbA1c", "Assesses average blood glucose.", 500, "24 hours"],
      ["Liver Function Test (LFT)", "Assesses liver health.", 700, "24 hours"],
      ["Thyroid Profile", "Measures thyroid hormone levels.", 550, "24 hours"],
      ["Vitamin D", "Measures vitamin D levels.", 900, "48 hours"],
      [
        "Kidney Function Test (KFT)",
        "Assesses kidney function.",
        650,
        "24 hours",
      ],
      ["Urine Routine", "Routine urine examination.", 250, "Same day"],
    ] as const;

    for (const [name, description, price, duration] of labTests) {
      const existing = await prisma.labTest.findFirst({ where: { name } });

      if (existing) {
        await prisma.labTest.update({
          where: { id: existing.id },
          data: { description, price, duration, isAvailable: true },
        });
      } else {
        await prisma.labTest.create({
          data: { name, description, price, duration, isAvailable: true },
        });
      }
    }

    console.log("Lab tests seeded.");

    // --------------------------------------------------
    // 6. FIFTEEN APPOINTMENTS
    // --------------------------------------------------

    const dateOffset = (days: number) => {
      const date = new Date();
      date.setUTCHours(0, 0, 0, 0);
      date.setUTCDate(date.getUTCDate() + days);
      return date;
    };

    const appointmentData = [
      [0, 0, -20, "09:00", "COMPLETED", "Routine cardiac consultation"],
      [1, 1, -18, "09:30", "COMPLETED", "Skin allergy consultation"],
      [2, 2, -16, "10:00", "COMPLETED", "Child wellness check"],
      [3, 3, -14, "10:30", "COMPLETED", "Knee pain"],
      [4, 4, -12, "11:00", "COMPLETED", "General health check-up"],
      [5, 5, -10, "11:30", "COMPLETED", "Recurring headaches"],
      [6, 0, -8, "12:00", "NO_SHOW", "Follow-up consultation"],
      [7, 1, -6, "12:30", "NO_SHOW", "Skin irritation"],
      [8, 2, -4, "13:00", "CANCELLED", "Routine check-up"],
      [0, 3, 2, "09:00", "BOOKED", "Back pain consultation"],
      [1, 4, 3, "09:30", "BOOKED", "Fever and fatigue"],
      [2, 5, 4, "10:00", "BOOKED", "Migraine follow-up"],
      [3, 0, 5, "10:30", "BOOKED", "Heart health follow-up"],
      [4, 1, 6, "11:00", "BOOKED", "Dermatology follow-up"],
      [5, 2, 7, "11:30", "BOOKED", "Child wellness follow-up"],
    ] as const;

    const createdAppointments: {
      id: string;
      patientId: string;
      doctorId: string;
      status: string;
    }[] = [];

    for (const [
      patientIndex,
      doctorIndex,
      days,
      startTime,
      status,
      reason,
    ] of appointmentData) {
      const patientId = patientIds[patientIndex];
      const doctorId = doctorIds[doctorIndex];

      if (!patientId || !doctorId) {
        throw new Error(
          "Missing patient or doctor while creating appointments.",
        );
      }

      const date = dateOffset(days);
      const [hour, minute] = startTime.split(":").map(Number);
      const endTotal = hour * 60 + minute + 30;
      const endTime = `${String(Math.floor(endTotal / 60)).padStart(2, "0")}:${String(endTotal % 60).padStart(2, "0")}`;

      const existing = await prisma.appointment.findFirst({
        where: { patientId, doctorId, date, startTime },
      });

      const appointment = existing
        ? await prisma.appointment.update({
            where: { id: existing.id },
            data: { endTime, status, reason },
            select: { id: true, patientId: true, doctorId: true, status: true },
          })
        : await prisma.appointment.create({
            data: {
              patientId,
              doctorId,
              date,
              startTime,
              endTime,
              status,
              reason,
            },
            select: { id: true, patientId: true, doctorId: true, status: true },
          });

      createdAppointments.push(appointment);
    }

    console.log("Appointments seeded.");

    // --------------------------------------------------
    // 7. SIX PRESCRIPTIONS, TWO ITEMS EACH
    // --------------------------------------------------

    const prescriptionData = [
      {
        diagnosis: "Mild hypertension",
        notes: "Monitor blood pressure and reduce sodium intake.",
        items: [
          ["Amlodipine 5mg", "5 mg", "Once daily", "30 days"],
          ["Vitamin D", "As directed", "Once weekly", "4 weeks"],
        ],
      },
      {
        diagnosis: "Seasonal allergic dermatitis",
        notes: "Avoid known allergens and maintain skin hydration.",
        items: [
          ["Cetirizine 10mg", "10 mg", "Once daily", "5 days"],
          ["Vitamin C 500mg", "500 mg", "Once daily", "10 days"],
        ],
      },
      {
        diagnosis: "Viral fever",
        notes: "Maintain hydration and monitor symptoms.",
        items: [
          ["Paracetamol 500mg", "500 mg", "As needed", "3 days"],
          ["ORS Sachet", "1 sachet", "As directed", "2 days"],
        ],
      },
      {
        diagnosis: "Knee joint inflammation",
        notes: "Rest the joint and avoid strenuous activity.",
        items: [
          ["Ibuprofen 400mg", "400 mg", "After meals", "5 days"],
          ["Diclofenac Gel 30g", "Apply locally", "Twice daily", "7 days"],
        ],
      },
      {
        diagnosis: "Acidity and indigestion",
        notes: "Avoid late meals and spicy foods.",
        items: [
          ["Omeprazole 20mg", "20 mg", "Before breakfast", "14 days"],
          ["ORS Sachet", "1 sachet", "As directed", "2 days"],
        ],
      },
      {
        diagnosis: "Migraine",
        notes: "Maintain regular sleep and hydration.",
        items: [
          ["Paracetamol 500mg", "500 mg", "As needed", "3 days"],
          ["Vitamin B12", "As directed", "Once daily", "30 days"],
        ],
      },
    ] as const;

    for (let i = 0; i < prescriptionData.length; i++) {
      const appointment = createdAppointments[i];
      const prescription = prescriptionData[i];

      if (!appointment || appointment.status !== "COMPLETED") {
        throw new Error(
          `Prescription ${i + 1} requires a completed appointment.`,
        );
      }

      const existing = await prisma.prescription.findUnique({
        where: { appointmentId: appointment.id },
      });

      const items = prescription.items.map(
        ([medicineName, dosage, frequency, duration]) => ({
          medicineName,
          dosage,
          frequency,
          duration,
        }),
      );

      if (existing) {
        await prisma.prescription.update({
          where: { id: existing.id },
          data: {
            diagnosis: prescription.diagnosis,
            notes: prescription.notes,
            items: {
              deleteMany: {},
              create: items,
            },
          },
        });
      } else {
        await prisma.prescription.create({
          data: {
            appointmentId: appointment.id,
            doctorId: appointment.doctorId,
            patientId: appointment.patientId,
            diagnosis: prescription.diagnosis,
            notes: prescription.notes,
            items: { create: items },
          },
        });
      }
    }

    console.log("Prescriptions seeded.");

    console.log("\nMediCare seed completed successfully.");
    console.log("Admin:      admin@medicare.in / admin123");
    console.log("Doctor:     dr.rao@medicare.in / doctor123");
    console.log("Patient:    priya@medicare.in / patient123");
    console.log("Pharmacist: pharma@medicare.in / pharma123");
    console.log("Other doctors use doctor123; other patients use patient123.");
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error("Seed failed:", error);
  process.exit(1);
});
