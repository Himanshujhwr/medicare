import { Router } from "express";
import { authenticate, authorize } from "../middleware/auth.middleware";
import {
  listAdminAppointments,
  cancelAdminAppointmentController,
} from "../controllers/admin-appointment.controller";

const router = Router();

router.use(authenticate, authorize("ADMIN"));

router.get("/", listAdminAppointments);
router.patch("/:id/cancel", cancelAdminAppointmentController);

export default router;
