import { Navigate, Route, Routes } from "react-router-dom";

import LoginPage from "./pages/auth/LoginPage";
import DashboardHome from "./pages/DashboardHome";
import ProtectedRoute from "./components/common/ProtectedRoute";
import DashboardLayout from "./components/layout/DashboardLayout";

import type { UserRole } from "./services/auth.service";

import DoctorListingPage from "./pages/patient/DoctorListingPage";
import DoctorProfilePage from "./pages/patient/DoctorProfilePage";
import DoctorDashboard from "./pages/doctor/DoctorDashboard";

import PatientAppointments from "./pages/patient/PatientAppointments";
import PatientPrescriptions from "./pages/patient/PatientPrescriptions";
import PatientPharmacy from "./pages/patient/PatientPharmacy";
import PatientOrders from "./pages/patient/PatientOrders";
import PatientLabTests from "./pages/patient/PatientLabTests";

import PharmacistDashboard from "./pages/pharmacist/PharmacistDashboard";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminDoctors from "./pages/admin/AdminDoctors";

import AdminPatients from "./pages/admin/AdminPatients";
import AdminAppointments from "./pages/admin/AdminAppointments";

import AdminReports from "./pages/admin/AdminReports";

const rolePaths: Record<UserRole, string> = {
  PATIENT: "/patient",
  DOCTOR: "/doctor",
  ADMIN: "/admin",
  PHARMACIST: "/pharmacist",
};

function HomeRedirect() {
  const token = localStorage.getItem("medicare_token");
  const savedUser = localStorage.getItem("medicare_user");

  if (!token || !savedUser) {
    return <Navigate to="/login" replace />;
  }

  try {
    const user = JSON.parse(savedUser) as { role: UserRole };
    return <Navigate to={rolePaths[user.role] || "/login"} replace />;
  } catch {
    localStorage.removeItem("medicare_token");
    localStorage.removeItem("medicare_user");
    return <Navigate to="/login" replace />;
  }
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomeRedirect />} />
      <Route path="/login" element={<LoginPage />} />

      {/* Patient routes */}
      <Route element={<ProtectedRoute allowedRoles={["PATIENT"]} />}>
        <Route
          path="/patient"
          element={
            <DashboardLayout>
              <DashboardHome />
            </DashboardLayout>
          }
        />
        <Route
          path="/patient/appointments"
          element={
            <DashboardLayout>
              <PatientAppointments />
            </DashboardLayout>
          }
        />
        <Route
          path="/patient/prescriptions"
          element={
            <DashboardLayout>
              <PatientPrescriptions />
            </DashboardLayout>
          }
        />
        <Route
          path="/patient/pharmacy"
          element={
            <DashboardLayout>
              <PatientPharmacy />
            </DashboardLayout>
          }
        />
        <Route
          path="/patient/orders"
          element={
            <DashboardLayout>
              <PatientOrders />
            </DashboardLayout>
          }
        />
        <Route
          path="/patient/lab-tests"
          element={
            <DashboardLayout>
              <PatientLabTests />
            </DashboardLayout>
          }
        />
        <Route path="/doctors" element={<DoctorListingPage />} />
        <Route path="/doctors/:id" element={<DoctorProfilePage />} />
      </Route>

      {/* Doctor routes */}
      <Route element={<ProtectedRoute allowedRoles={["DOCTOR"]} />}>
        <Route
          path="/doctor"
          element={
            <DashboardLayout>
              <DoctorDashboard />
            </DashboardLayout>
          }
        />
      </Route>

      {/* Pharmacist routes */}
      <Route element={<ProtectedRoute allowedRoles={["PHARMACIST"]} />}>
        <Route
          path="/pharmacist"
          element={
            <DashboardLayout>
              <PharmacistDashboard />
            </DashboardLayout>
          }
        />
      </Route>

      {/* Admin routes */}
      <Route element={<ProtectedRoute allowedRoles={["ADMIN"]} />}>
        <Route
          path="/admin"
          element={
            <DashboardLayout>
              <AdminDashboard />
            </DashboardLayout>
          }
        />
        <Route
          path="/admin/doctors"
          element={
            <DashboardLayout>
              <AdminDoctors />
            </DashboardLayout>
          }
        />
        <Route
          path="/admin/patients"
          element={
            <DashboardLayout>
              <AdminPatients />
            </DashboardLayout>
          }
        />
        <Route
          path="/admin/appointments"
          element={
            <DashboardLayout>
              <AdminAppointments />
            </DashboardLayout>
          }
        />
        <Route
          path="/admin/reports"
          element={
            <DashboardLayout>
              <AdminReports />
            </DashboardLayout>
          }
        />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
