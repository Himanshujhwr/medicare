import { Router } from "express";
import { authenticate, authorize } from "../middleware/auth.middleware";
import {
  listAdminPatients,
  changeAdminPatientStatus,
} from "../controllers/admin-patient.controller";

const router = Router();

router.use(authenticate, authorize("ADMIN"));

router.get("/", listAdminPatients);
router.patch("/:id/status", changeAdminPatientStatus);

export default router;
