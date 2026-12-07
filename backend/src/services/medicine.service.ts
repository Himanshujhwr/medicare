import { prisma } from "../config/database";

interface MedicineInput {
  name: string;
  description?: string;
  category?: string;
  manufacturer?: string;
  price: number;
  stock: number;
  expiryDate: string;
}

export async function getMedicines(options: {
  search?: string;
  page?: number;
  limit?: number;
  lowStock?: boolean;
  patientCatalogue?: boolean;
}) {
  const page = Math.max(1, options.page || 1);
  const limit = Math.min(100, Math.max(1, options.limit || 10));

  // Use today's date at midnight in UTC for expiry filtering.
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  const where = {
    isDeleted: false,

    // Hide expired medicines from patients only.
    ...(options.patientCatalogue
      ? {
          expiryDate: {
            gte: today,
          },
        }
      : {}),

    // Search by medicine name, category or manufacturer.
    ...(options.search
      ? {
          OR: [
            {
              name: {
                contains: options.search,
                mode: "insensitive" as const,
              },
            },
            {
              category: {
                contains: options.search,
                mode: "insensitive" as const,
              },
            },
            {
              manufacturer: {
                contains: options.search,
                mode: "insensitive" as const,
              },
            },
          ],
        }
      : {}),

    // Optional low-stock filter.
    ...(options.lowStock ? { stock: { lt: 10 } } : {}),
  };

  const [medicines, total] = await Promise.all([
    prisma.medicine.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      orderBy: {
        name: "asc",
      },
    }),

    prisma.medicine.count({
      where,
    }),
  ]);

  return {
    medicines,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

export async function getMedicineById(id: string) {
  return prisma.medicine.findFirst({
    where: {
      id,
      isDeleted: false,
    },
  });
}

export async function createMedicine(data: MedicineInput) {
  return prisma.medicine.create({
    data: {
      ...data,
      expiryDate: new Date(`${data.expiryDate}T00:00:00.000Z`),
    },
  });
}

export async function updateMedicine(id: string, data: Partial<MedicineInput>) {
  const existing = await getMedicineById(id);

  if (!existing) {
    throw new Error("MEDICINE_NOT_FOUND");
  }

  const { expiryDate, ...otherFields } = data;

  return prisma.medicine.update({
    where: {
      id,
    },
    data: {
      ...otherFields,
      ...(expiryDate
        ? {
            expiryDate: new Date(`${expiryDate}T00:00:00.000Z`),
          }
        : {}),
    },
  });
}

export async function softDeleteMedicine(id: string) {
  const existing = await getMedicineById(id);

  if (!existing) {
    throw new Error("MEDICINE_NOT_FOUND");
  }

  return prisma.medicine.update({
    where: {
      id,
    },
    data: {
      isDeleted: true,
    },
  });
}

export async function getLowStockMedicines() {
  return prisma.medicine.findMany({
    where: {
      isDeleted: false,
      stock: {
        lt: 10,
      },
    },
    orderBy: {
      stock: "asc",
    },
  });
}
