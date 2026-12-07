import { Router } from "express";
import { addDoctor } from "../controllers/doctor.controller";
import {
  listDoctors,
  doctorDetails,
} from "../controllers/doctor-search.controller";
import { authenticate, authorize } from "../middleware/auth.middleware";

const router = Router();

// Public doctor search and profiles
router.get("/", listDoctors);
router.get("/:id", doctorDetails);

// Admin-only doctor creation
router.post("/", authenticate, authorize("ADMIN"), addDoctor);

export default router;
