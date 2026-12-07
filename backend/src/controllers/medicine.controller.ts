import { Response } from "express";
import { z } from "zod";
import { AuthRequest } from "../middleware/auth.middleware";

import {
  getMedicines,
  getMedicineById,
  createMedicine,
  updateMedicine,
  softDeleteMedicine,
  getLowStockMedicines,
} from "../services/medicine.service";

const medicineSchema = z.object({
  name: z.string().trim().min(2),
  description: z.string().optional(),
  category: z.string().optional(),
  manufacturer: z.string().optional(),
  price: z.coerce.number().positive(),
  stock: z.coerce.number().int().min(0),
  expiryDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

const updateMedicineSchema = medicineSchema.partial();

// List medicines.
// Patients see only non-expired medicines.
// Pharmacists and admins can see all non-deleted medicines.
export async function listMedicines(req: AuthRequest, res: Response) {
  try {
    const result = await getMedicines({
      search:
        typeof req.query.search === "string" ? req.query.search : undefined,

      page: Number(req.query.page) || 1,

      limit: Number(req.query.limit) || 10,

      lowStock: req.query.lowStock === "true",

      patientCatalogue: req.user?.role === "PATIENT",
    });

    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    console.error("List medicines error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch medicines",
    });
  }
}

// Get medicine details.
export async function medicineDetails(req: AuthRequest, res: Response) {
  try {
    const id = String(req.params.id);
    const medicine = await getMedicineById(id);

    if (!medicine) {
      return res.status(404).json({
        success: false,
        message: "Medicine not found",
      });
    }

    // Prevent patients from accessing expired medicine details.
    if (req.user?.role === "PATIENT") {
      const today = new Date();
      today.setUTCHours(0, 0, 0, 0);

      const expiryDate = new Date(medicine.expiryDate);
      expiryDate.setUTCHours(0, 0, 0, 0);

      if (expiryDate < today) {
        return res.status(404).json({
          success: false,
          message: "Medicine not found",
        });
      }
    }

    return res.status(200).json({
      success: true,
      data: medicine,
    });
  } catch (error) {
    console.error("Medicine details error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch medicine",
    });
  }
}

// Add medicine.
export async function addMedicine(req: AuthRequest, res: Response) {
  try {
    const parsed = medicineSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid medicine data",
        errors: parsed.error.flatten(),
      });
    }

    const medicine = await createMedicine(parsed.data);

    return res.status(201).json({
      success: true,
      message: "Medicine added successfully",
      data: medicine,
    });
  } catch (error) {
    console.error("Add medicine error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to add medicine",
    });
  }
}

// Update medicine.
export async function editMedicine(req: AuthRequest, res: Response) {
  try {
    const parsed = updateMedicineSchema.safeParse(req.body);

    if (!parsed.success || Object.keys(req.body ?? {}).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Provide valid medicine fields to update",
        errors: parsed.success ? undefined : parsed.error.flatten(),
      });
    }

    const id = String(req.params.id);
    const medicine = await updateMedicine(id, parsed.data);

    return res.status(200).json({
      success: true,
      message: "Medicine updated successfully",
      data: medicine,
    });
  } catch (error) {
    if (error instanceof Error && error.message === "MEDICINE_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: "Medicine not found",
      });
    }

    console.error("Edit medicine error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update medicine",
    });
  }
}

// Soft-delete medicine.
export async function removeMedicine(req: AuthRequest, res: Response) {
  try {
    const id = String(req.params.id);
    await softDeleteMedicine(id);

    return res.status(200).json({
      success: true,
      message: "Medicine removed successfully",
    });
  } catch (error) {
    if (error instanceof Error && error.message === "MEDICINE_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: "Medicine not found",
      });
    }

    console.error("Remove medicine error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to remove medicine",
    });
  }
}

// Get low-stock medicines.
export async function lowStockMedicines(_req: AuthRequest, res: Response) {
  try {
    const medicines = await getLowStockMedicines();

    return res.status(200).json({
      success: true,
      count: medicines.length,
      data: medicines,
    });
  } catch (error) {
    console.error("Low stock medicines error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch low-stock medicines",
    });
  }
}
