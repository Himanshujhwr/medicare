import { useState } from "react";
import {
  LayoutDashboard,
  CalendarDays,
  Users,
  FileText,
  Pill,
  Package,
  FlaskConical,
  LogOut,
  Menu,
  X,
  ChevronDown,
  Stethoscope,
} from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import "./DashboardLayout.css";

const navigation = {
  PATIENT: [
    { label: "Dashboard", path: "/patient", icon: LayoutDashboard },
    { label: "Find Doctors", path: "/doctors", icon: Stethoscope },
    {
      label: "Appointments",
      path: "/patient/appointments",
      icon: CalendarDays,
    },
    { label: "Prescriptions", path: "/patient/prescriptions", icon: FileText },
    { label: "Pharmacy", path: "/patient/pharmacy", icon: Pill },
    {
      label: "My Orders",
      path: "/patient/orders",
      icon: Package,
    },
    { label: "Lab Tests", path: "/patient/lab-tests", icon: FlaskConical },
  ],
  DOCTOR: [
    { label: "Dashboard", path: "/doctor", icon: LayoutDashboard },
    {
      label: "Appointment Queue",
      path: "/doctor/appointments",
      icon: CalendarDays,
    },
    { label: "My Patients", path: "/doctor/patients", icon: Users },
    { label: "Prescriptions", path: "/doctor/prescriptions", icon: FileText },
  ],
  PHARMACIST: [
    { label: "Dashboard", path: "/pharmacist", icon: LayoutDashboard },
    { label: "Medicine Inventory", path: "/pharmacist/inventory", icon: Pill },
    { label: "Orders", path: "/pharmacist/orders", icon: FileText },
  ],
  ADMIN: [
    { label: "Dashboard", path: "/admin", icon: LayoutDashboard },
    { label: "Doctors", path: "/admin/doctors", icon: Stethoscope },
    { label: "Patients", path: "/admin/patients", icon: Users },
    { label: "Appointments", path: "/admin/appointments", icon: CalendarDays },
    { label: "Reports", path: "/admin/reports", icon: FileText },
  ],
};

function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const role = user?.role || "PATIENT";
  const links =
    navigation[role as keyof typeof navigation] || navigation.PATIENT;

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="dashboard-shell">
      {sidebarOpen && (
        <button
          className="sidebar-overlay"
          aria-label="Close navigation"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`dashboard-sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="sidebar-brand">
          <span className="brand-icon">
            <Stethoscope size={23} />
          </span>
          <span>
            MediCare<small>HEALTHCARE PORTAL</small>
          </span>
          <button
            className="mobile-close"
            onClick={() => setSidebarOpen(false)}
          >
            <X />
          </button>
        </div>

        <div className="sidebar-section-label">WORKSPACE</div>
        <nav className="sidebar-navigation">
          {links.map(({ label, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              end={path === `/${role.toLowerCase()}`}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                isActive ? "sidebar-link active" : "sidebar-link"
              }
            >
              <Icon size={19} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <button className="sidebar-link" onClick={handleLogout}>
            <LogOut size={19} />
            <span>Sign out</span>
          </button>
          <div className="sidebar-version">MediCare v1.0</div>
        </div>
      </aside>

      <div className="dashboard-main">
        <header className="dashboard-topbar">
          <button
            className="mobile-menu"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open navigation"
          >
            <Menu />
          </button>

          <span className="topbar-label">Healthcare Management System</span>

          <div className="profile-area">
            <button
              className="profile-trigger"
              onClick={() => setProfileOpen(!profileOpen)}
            >
              <span className="profile-avatar">
                {(user?.name || "U").charAt(0).toUpperCase()}
              </span>
              <span className="profile-identity">
                <strong>{user?.name || "User"}</strong>
                <small>
                  {role === "DOCTOR"
                    ? "Doctor"
                    : role.charAt(0) + role.slice(1).toLowerCase()}
                </small>
              </span>
              <ChevronDown size={16} />
            </button>

            {profileOpen && (
              <div className="profile-dropdown">
                <div className="profile-dropdown-user">
                  <strong>{user?.name}</strong>
                  <small>{user?.email}</small>
                  <small>{role}</small>
                </div>
                <button onClick={handleLogout}>
                  <LogOut size={16} /> Sign out
                </button>
              </div>
            )}
          </div>
        </header>

        <div className="dashboard-content">{children}</div>
      </div>
    </div>
  );
}

export default DashboardLayout;
