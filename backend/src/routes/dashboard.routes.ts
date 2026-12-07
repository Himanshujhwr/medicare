import { Router } from "express";
import {
  patientDashboard,
  doctorDashboard,
  adminDashboard,
} from "../controllers/dashboard.controller";
import { authenticate, authorize } from "../middleware/auth.middleware";

const router = Router();

router.get("/patient", authenticate, authorize("PATIENT"), patientDashboard);

router.get("/doctor", authenticate, authorize("DOCTOR"), doctorDashboard);

router.get("/admin", authenticate, authorize("ADMIN"), adminDashboard);

export default router;
