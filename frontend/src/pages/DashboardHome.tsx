import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  CalendarDays,
  ClipboardList,
  FileText,
  FlaskConical,
  HeartPulse,
  Package,
  Pill,
  Plus,
  ShoppingBag,
  Stethoscope,
  ArrowUpRight,
  Clock3,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { getPatientDashboard } from "../services/dashboard.service";
import "./DashboardHome.css";

type DashboardData = {
  summary?: {
    upcomingAppointments?: number;
    completedAppointments?: number;
    totalPrescriptions?: number;
    totalOrders?: number | string;
    totalLabBookings?: number;
  };
  upcomingAppointments?: any[];
  recentOrders?: any[];
  recentLabBookings?: any[];
  recentPrescriptions?: any[];
};

const formatDate = (value?: string) => {
  if (!value) return "Date unavailable";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const money = (value?: number | string) =>
  `₹${Number(value || 0).toLocaleString("en-IN")}`;

function DashboardHome() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      try {
        setLoading(true);
        setError("");
        const response = await getPatientDashboard();

        if (active) {
          // API response format: { success: true, data: { summary, ... } }
          setDashboard(response?.data ?? response);
        }
      } catch (err: any) {
        if (active) {
          setError(
            err.response?.data?.message ||
              "We couldn't load your dashboard. Please try again.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    if (user?.role === "PATIENT") loadDashboard();
    else setLoading(false);

    return () => {
      active = false;
    };
  }, [user]);

  const summary = dashboard?.summary;

  const readyReports = useMemo(
    () =>
      (dashboard?.recentLabBookings ?? []).filter((item) =>
        ["COMPLETED", "REPORT_READY"].includes(
          String(item.status || "").toUpperCase(),
        ),
      ).length,
    [dashboard],
  );

  const stats = [
    {
      label: "Upcoming appointments",
      value: summary?.upcomingAppointments ?? 0,
      note: "Your scheduled visits",
      icon: CalendarDays,
      color: "mint",
    },
    {
      label: "Prescriptions",
      value: summary?.totalPrescriptions ?? 0,
      note: "Prescriptions from doctors",
      icon: ClipboardList,
      color: "purple",
    },
    {
      label: "Lab bookings",
      value: summary?.totalLabBookings ?? 0,
      note: `${readyReports} reports ready`,
      icon: FlaskConical,
      color: "blue",
    },
    {
      label: "Medicine orders",
      value: summary?.totalOrders ?? 0,
      note: "Your pharmacy orders",
      icon: Package,
      color: "orange",
    },
  ];

  const appointments = dashboard?.upcomingAppointments ?? [];
  const orders = dashboard?.recentOrders ?? [];
  const labs = dashboard?.recentLabBookings ?? [];

  return (
    <div className="med-content">
      <section className="med-welcome-row">
        <div>
          <div className="med-eyebrow">
            <span /> YOUR HEALTH, IN ONE PLACE
          </div>
          <h1>
            Hello, {user?.name?.split(" ")[0] || "there"} <span>👋</span>
          </h1>
          <p>Here's what's happening with your health today.</p>
        </div>
        <div className="med-date-pill">
          <CalendarDays size={17} />
          {new Date().toLocaleDateString("en-IN", {
            weekday: "long",
            day: "numeric",
            month: "long",
          })}
        </div>
      </section>

      {error && (
        <div className="med-error">
          <AlertCircle size={19} />
          <span>{error}</span>
          <button onClick={() => window.location.reload()}>Retry</button>
        </div>
      )}

      <section className="med-stats-grid">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <article className="med-stat-card" key={stat.label}>
              <div className={`med-stat-icon ${stat.color}`}>
                <Icon size={21} />
              </div>
              <div className="med-stat-label">{stat.label}</div>
              <div className="med-stat-value">
                {loading ? <span className="med-skeleton" /> : stat.value}
              </div>
              <div className="med-stat-note">{stat.note}</div>
            </article>
          );
        })}
      </section>

      <section className="med-hero-card">
        <div className="med-hero-content">
          <span className="med-hero-tag">YOUR WELLNESS MATTERS</span>
          <h2>
            Take charge of your
            <br />
            health, every day.
          </h2>
          <p>
            Find the right care, stay on top of appointments, and keep your
            health records close.
          </p>
          <button
            onClick={() => navigate("/doctors")}
            className="med-hero-button"
          >
            Find a doctor <ArrowUpRight size={17} />
          </button>
        </div>
        <div className="med-hero-art">
          <div className="med-hero-circle circle-one" />
          <div className="med-hero-circle circle-two" />
          <div className="med-hero-heart">
            <HeartPulse size={82} strokeWidth={1.3} />
          </div>
          <div className="med-floating-card">
            <div className="med-floating-check">
              <CheckCircle2 size={18} />
            </div>
            <div>
              <strong>Care that connects</strong>
              <span>Your health journey, simplified</span>
            </div>
          </div>
        </div>
      </section>

      <section className="med-section-heading">
        <div>
          <h2>Quick actions</h2>
          <p>Everything you need, just a click away.</p>
        </div>
      </section>

      <section className="med-actions-grid">
        <button
          className="med-action-card"
          onClick={() => navigate("/doctors")}
        >
          <div className="med-action-icon action-green">
            <Plus size={22} />
          </div>
          <div>
            <strong>Book appointment</strong>
            <span>Choose a doctor and time</span>
          </div>
          <ArrowUpRight size={17} className="med-action-arrow" />
        </button>
        <button
          className="med-action-card"
          onClick={() => navigate("/patient/pharmacy")}
        >
          <div className="med-action-icon action-orange">
            <ShoppingBag size={21} />
          </div>
          <div>
            <strong>Order medicines</strong>
            <span>Browse the pharmacy</span>
          </div>
          <ArrowUpRight size={17} className="med-action-arrow" />
        </button>
        <button
          className="med-action-card"
          onClick={() => navigate("/patient/lab-tests")}
        >
          <div className="med-action-icon action-blue">
            <FlaskConical size={21} />
          </div>
          <div>
            <strong>Book a lab test</strong>
            <span>Tests and health reports</span>
          </div>
          <ArrowUpRight size={17} className="med-action-arrow" />
        </button>
      </section>

      <section className="med-bottom-grid">
        <article className="med-panel med-appointments-panel">
          <div className="med-panel-heading">
            <div>
              <h2>Upcoming appointments</h2>
              <p>Your next visits with specialists</p>
            </div>
            <button onClick={() => navigate("/patient/appointments")}>
              View all <ArrowUpRight size={15} />
            </button>
          </div>

          {loading ? (
            <div className="med-loading-row">
              <span className="med-skeleton" />
            </div>
          ) : appointments.length === 0 ? (
            <div className="med-empty-state">
              <div className="med-empty-icon">
                <CalendarDays size={25} />
              </div>
              <strong>No upcoming appointments</strong>
              <p>When you book a doctor, your appointment will appear here.</p>
              <button onClick={() => navigate("/doctors")}>
                Find a doctor <ArrowUpRight size={15} />
              </button>
            </div>
          ) : (
            <div className="med-list">
              {appointments.slice(0, 4).map((appointment: any) => (
                <div className="med-appointment-row" key={appointment.id}>
                  <div className="med-doctor-avatar">
                    <Stethoscope size={20} />
                  </div>
                  <div className="med-row-main">
                    <strong>
                      {appointment.doctor?.user?.name ||
                        appointment.doctor?.name ||
                        "Doctor"}
                    </strong>
                    <span>
                      {appointment.doctor?.specialization ||
                        appointment.reason ||
                        "Consultation"}
                    </span>
                  </div>
                  <div className="med-row-date">
                    <strong>{formatDate(appointment.date)}</strong>
                    <span>
                      <Clock3 size={13} />{" "}
                      {appointment.startTime || "Time pending"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </article>

        <article className="med-panel med-health-panel">
          <div className="med-panel-heading">
            <div>
              <h2>Your health snapshot</h2>
              <p>A quick look at your care activity</p>
            </div>
            <HeartPulse size={21} className="med-panel-accent" />
          </div>
          <div className="med-health-item">
            <div className="med-health-icon purple">
              <FileText size={18} />
            </div>
            <div>
              <strong>Completed visits</strong>
              <span>Doctor consultations</span>
            </div>
            <b>{loading ? "—" : (summary?.completedAppointments ?? 0)}</b>
          </div>
          <div className="med-health-item">
            <div className="med-health-icon blue">
              <FlaskConical size={18} />
            </div>
            <div>
              <strong>Lab reports ready</strong>
              <span>Completed lab bookings</span>
            </div>
            <b>{loading ? "—" : readyReports}</b>
          </div>
          <div className="med-health-item">
            <div className="med-health-icon orange">
              <Package size={18} />
            </div>
            <div>
              <strong>Medicine orders</strong>
              <span>Orders placed</span>
            </div>
            <b>{loading ? "—" : (summary?.totalOrders ?? 0)}</b>
          </div>
        </article>
      </section>

      <section className="med-bottom-grid med-activity-grid">
        <article className="med-panel">
          <div className="med-panel-heading">
            <div>
              <h2>Recent medicine orders</h2>
              <p>Your latest pharmacy activity</p>
            </div>
            <button onClick={() => navigate("/patient/pharmacy")}>
              View all <ArrowUpRight size={15} />
            </button>
          </div>
          {loading ? (
            <div className="med-loading-row">
              <span className="med-skeleton" />
            </div>
          ) : orders.length === 0 ? (
            <div className="med-compact-empty">No medicine orders yet.</div>
          ) : (
            <div className="med-list">
              {orders.slice(0, 4).map((order: any) => (
                <div className="med-order-row" key={order.id}>
                  <div className="med-order-icon">
                    <Pill size={18} />
                  </div>
                  <div className="med-row-main">
                    <strong>
                      Order #{String(order.id).slice(0, 8).toUpperCase()}
                    </strong>
                    <span>{formatDate(order.createdAt)}</span>
                  </div>
                  <div className="med-order-right">
                    <strong>{money(order.total)}</strong>
                    <span
                      className={`med-status ${String(order.status).toLowerCase()}`}
                    >
                      {String(order.status || "PLACED").replace("_", " ")}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </article>

        <article className="med-panel">
          <div className="med-panel-heading">
            <div>
              <h2>Recent lab bookings</h2>
              <p>Track your diagnostic tests</p>
            </div>
            <button onClick={() => navigate("/patient/lab-tests")}>
              View all <ArrowUpRight size={15} />
            </button>
          </div>
          {loading ? (
            <div className="med-loading-row">
              <span className="med-skeleton" />
            </div>
          ) : labs.length === 0 ? (
            <div className="med-compact-empty">No lab bookings yet.</div>
          ) : (
            <div className="med-list">
              {labs.slice(0, 4).map((lab: any) => (
                <div className="med-order-row" key={lab.id}>
                  <div className="med-order-icon lab">
                    <FlaskConical size={18} />
                  </div>
                  <div className="med-row-main">
                    <strong>
                      {lab.labTest?.name || lab.test?.name || "Lab test"}
                    </strong>
                    <span>{formatDate(lab.bookingDate || lab.date)}</span>
                  </div>
                  <span
                    className={`med-status ${String(lab.status).toLowerCase()}`}
                  >
                    {String(lab.status || "BOOKED").replace("_", " ")}
                  </span>
                </div>
              ))}
            </div>
          )}
        </article>
      </section>

      <footer className="med-footer">
        <span>
          © {new Date().getFullYear()} MediCare. Your health, our priority.
        </span>
        <span>
          <HeartPulse size={14} /> Care made simpler.
        </span>
      </footer>
    </div>
  );
}

export default DashboardHome;
