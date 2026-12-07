import { Request, Response } from "express";
import {
  getAdminPatients,
  updateAdminPatientStatus,
} from "../services/admin-patient.service";

export async function listAdminPatients(req: Request, res: Response) {
  try {
    const result = await getAdminPatients({
      search: String(req.query.search || ""),
      status: String(req.query.status || "ALL"),
      page: Number(req.query.page) || 1,
      limit: Number(req.query.limit) || 10,
    });

    return res.status(200).json({
      success: true,
      data: result.patients,
      pagination: result.pagination,
    });
  } catch (error) {
    console.error("List admin patients error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve patients",
    });
  }
}

export async function changeAdminPatientStatus(req: Request, res: Response) {
  try {
    const id = req.params.id;
    const { isActive } = req.body;

    if (typeof id !== "string" || !id.trim() || typeof isActive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "Valid patient ID and isActive boolean are required",
      });
    }

    const patient = await updateAdminPatientStatus(id, isActive);

    return res.status(200).json({
      success: true,
      message: `Patient ${isActive ? "activated" : "deactivated"} successfully`,
      data: patient,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to update patient";

    return res.status(message === "Patient not found" ? 404 : 500).json({
      success: false,
      message,
    });
  }
}
