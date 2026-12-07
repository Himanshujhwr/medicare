import { Router } from "express";
import {
  listMedicines,
  medicineDetails,
  addMedicine,
  editMedicine,
  removeMedicine,
  lowStockMedicines,
} from "../controllers/medicine.controller";
import { authenticate, authorize } from "../middleware/auth.middleware";

const router = Router();

router.get(
  "/",
  authenticate,
  authorize("PATIENT", "PHARMACIST", "ADMIN"),
  listMedicines,
);
router.get(
  "/low-stock",
  authenticate,
  authorize("PHARMACIST", "ADMIN"),
  lowStockMedicines,
);
router.get(
  "/:id",
  authenticate,
  authorize("PHARMACIST", "ADMIN"),
  medicineDetails,
);
router.post("/", authenticate, authorize("PHARMACIST", "ADMIN"), addMedicine);
router.patch(
  "/:id",
  authenticate,
  authorize("PHARMACIST", "ADMIN"),
  editMedicine,
);
router.delete(
  "/:id",
  authenticate,
  authorize("PHARMACIST", "ADMIN"),
  removeMedicine,
);

export default router;
