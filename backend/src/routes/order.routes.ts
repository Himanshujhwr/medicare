import { Router } from "express";
import {
  placeOrder,
  myOrders,
  allOrders,
  changeOrderStatus,
} from "../controllers/order.controller";
import { authenticate, authorize } from "../middleware/auth.middleware";

const router = Router();

// Patient: place and view own orders
router.post("/", authenticate, authorize("PATIENT"), placeOrder);
router.get("/my", authenticate, authorize("PATIENT"), myOrders);

// Pharmacist/Admin: view and process orders
router.get("/", authenticate, authorize("PHARMACIST", "ADMIN"), allOrders);

router.patch(
  "/:id/status",
  authenticate,
  authorize("PHARMACIST", "ADMIN"),
  changeOrderStatus,
);

export default router;
