import { Router } from "express";
import {
  createPrescription,
  getMyPrescriptions,
} from "../controllers/prescription.controller";
import { authenticate, authorize } from "../middleware/auth.middleware";

const router = Router();

router.post(
  "/:appointmentId",
  authenticate,
  authorize("DOCTOR"),
  createPrescription,
);

router.get("/my", authenticate, authorize("PATIENT"), getMyPrescriptions);

export default router;
