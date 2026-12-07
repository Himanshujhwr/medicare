import { Router } from "express";
import { availableSlots } from "../controllers/appointment.controller";
import {
  createPatientAppointment,
  myAppointments,
  cancelPatientAppointment,
  reschedulePatientAppointment,
} from "../controllers/appointment-management.controller";
import {
  getDoctorQueue,
  updateDoctorAppointmentStatus,
} from "../controllers/doctor-appointment.controller";
import { authenticate, authorize } from "../middleware/auth.middleware";

const router = Router();

// Public: available appointment slots
router.get("/slots/:doctorId", availableSlots);

// Doctor: appointment queue and status
router.get("/doctor/queue", authenticate, authorize("DOCTOR"), getDoctorQueue);

router.patch(
  "/:id/status",
  authenticate,
  authorize("DOCTOR"),
  updateDoctorAppointmentStatus,
);

// Patient: appointment management
router.post("/", authenticate, authorize("PATIENT"), createPatientAppointment);
router.get("/my", authenticate, authorize("PATIENT"), myAppointments);
router.patch(
  "/:id/cancel",
  authenticate,
  authorize("PATIENT"),
  cancelPatientAppointment,
);
router.patch(
  "/:id/reschedule",
  authenticate,
  authorize("PATIENT"),
  reschedulePatientAppointment,
);

export default router;
