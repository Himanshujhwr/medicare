import { Router } from "express";
import {
  listLabTests,
  addLabTest,
  createPatientLabBooking,
  createDoctorLabOrder,
  myLabBookings,
  allLabBookings,
  changeLabBookingStatus,
} from "../controllers/lab-test.controller";
import { authenticate, authorize } from "../middleware/auth.middleware";

const router = Router();

// Test catalogue
router.get("/", authenticate, listLabTests);
router.post("/", authenticate, authorize("ADMIN"), addLabTest);

// Patient bookings
router.post(
  "/book",
  authenticate,
  authorize("PATIENT"),
  createPatientLabBooking,
);
router.get("/my", authenticate, authorize("PATIENT"), myLabBookings);

// Doctor orders a test for a patient
router.post(
  "/doctor-order",
  authenticate,
  authorize("DOCTOR"),
  createDoctorLabOrder,
);

// Admin manages bookings and report status
router.get("/bookings", authenticate, authorize("ADMIN"), allLabBookings);
router.patch(
  "/bookings/:id/status",
  authenticate,
  authorize("ADMIN"),
  changeLabBookingStatus,
);

export default router;
