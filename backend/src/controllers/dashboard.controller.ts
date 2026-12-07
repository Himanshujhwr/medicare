import { Response } from "express";
import { AuthRequest } from "../middleware/auth.middleware";
import {
  getPatientDashboard,
  getDoctorDashboard,
  getAdminDashboard,
} from "../services/dashboard.service";

export async function patientDashboard(req: AuthRequest, res: Response) {
  try {
    const data = await getPatientDashboard(req.user!.id);
    return res.json({ success: true, data });
  } catch (error) {
    console.error("Patient dashboard error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to load patient dashboard",
    });
  }
}

export async function doctorDashboard(req: AuthRequest, res: Response) {
  try {
    const data = await getDoctorDashboard(req.user!.id);
    return res.json({ success: true, data });
  } catch (error) {
    const message = error instanceof Error ? error.message : "SERVER_ERROR";

    return res.status(message === "DOCTOR_PROFILE_NOT_FOUND" ? 404 : 500).json({
      success: false,
      message,
    });
  }
}

export async function adminDashboard(_req: AuthRequest, res: Response) {
  try {
    const data = await getAdminDashboard();
    return res.json({ success: true, data });
  } catch (error) {
    console.error("Admin dashboard error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to load admin dashboard",
    });
  }
}
