import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { prisma } from "./config/database";
import authRoutes from "./routes/auth.routes";
import protectedRoutes from "./routes/protected.routes";
import doctorRoutes from "./routes/doctor.routes";
import appointmentRoutes from "./routes/appointment.routes";
import prescriptionRoutes from "./routes/prescription.routes";
import medicineRoutes from "./routes/medicine.routes";
import orderRoutes from "./routes/order.routes";
import labTestRoutes from "./routes/lab-test.routes";
import dashboardRoutes from "./routes/dashboard.routes";
import adminDoctorRoutes from "./routes/admin-doctor.routes";
import adminPatientRoutes from "./routes/admin-patient.routes";
import adminAppointmentRoutes from "./routes/admin-appointment.routes";

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

app.use("/api/auth", authRoutes);
app.use("/api/protected", protectedRoutes);
app.use("/api/doctors", doctorRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api/prescriptions", prescriptionRoutes);
app.use("/api/medicines", medicineRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/lab-tests", labTestRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/admin/doctors", adminDoctorRoutes);
app.use("/api/admin/patients", adminPatientRoutes);
app.use("/api/admin/appointments", adminAppointmentRoutes);

app.get("/api/health", async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;

    res.status(200).json({
      success: true,
      message: "MediCare API and database are running",
    });
  } catch {
    res.status(500).json({
      success: false,
      message: "Database connection failed",
    });
  }
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`MediCare API running on http://localhost:${PORT}`);
});
