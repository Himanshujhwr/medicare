import { Router } from "express";
import { authenticate, authorize } from "../middleware/auth.middleware";
import {
  listAdminDoctors,
  changeAdminDoctorStatus,
} from "../controllers/admin-doctor.controller";

const router = Router();

router.use(authenticate, authorize("ADMIN"));

router.get("/", listAdminDoctors);
router.patch("/:id/status", changeAdminDoctorStatus);

export default router;
