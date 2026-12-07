import { Router } from "express";
import {
  authenticate,
  authorize,
  AuthRequest,
} from "../middleware/auth.middleware";

const router = Router();

router.get("/profile", authenticate, (req: AuthRequest, res) => {
  res.status(200).json({
    success: true,
    message: "Authentication verified",
    user: req.user,
  });
});

router.get(
  "/patient",
  authenticate,
  authorize("PATIENT"),
  (req: AuthRequest, res) => {
    res.status(200).json({
      success: true,
      message: "Patient access granted",
      user: req.user,
    });
  },
);

router.get(
  "/admin",
  authenticate,
  authorize("ADMIN"),
  (req: AuthRequest, res) => {
    res.status(200).json({
      success: true,
      message: "Admin access granted",
      user: req.user,
    });
  },
);

export default router;
