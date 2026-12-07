import { useEffect, useState } from "react";
import {
  CalendarDays,
  Clock,
  UserRound,
  FileText,
  XCircle,
} from "lucide-react";
import api from "../../services/api";
import "./PatientAppointments.css";

interface Appointment {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  status: "BOOKED" | "COMPLETED" | "CANCELLED" | "NO_SHOW";
  reason?: string | null;
  doctor: {
    specialization: string;
    user: {
      name: string;
    };
  };
  prescription: { id: string } | null;
}

type Filter = "ALL" | "UPCOMING" | "PAST";

export default function PatientAppointments() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [filter, setFilter] = useState<Filter>("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  async function loadAppointments() {
    try {
      setLoading(true);
      setError("");
      const response = await api.get("/appointments/my");
      setAppointments(response.data.data || []);
    } catch (err: any) {
      setError(err.response?.data?.message || "Unable to load appointments.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAppointments();
  }, []);

  async function cancelAppointment(id: string) {
    if (!window.confirm("Are you sure you want to cancel this appointment?")) {
      return;
    }

    try {
      setCancellingId(id);
      await api.patch(`/appointments/${id}/cancel`);
      await loadAppointments();
    } catch (err: any) {
      setError(err.response?.data?.message || "Unable to cancel appointment.");
    } finally {
      setCancellingId(null);
    }
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const filteredAppointments = appointments.filter((appointment) => {
    const appointmentDate = new Date(appointment.date);
    appointmentDate.setHours(0, 0, 0, 0);

    if (filter === "UPCOMING") {
      return appointment.status === "BOOKED" && appointmentDate >= today;
    }

    if (filter === "PAST") {
      return appointment.status !== "BOOKED" || appointmentDate < today;
    }

    return true;
  });

  const counts = {
    all: appointments.length,
    upcoming: appointments.filter(
      (a) => a.status === "BOOKED" && new Date(a.date) >= today,
    ).length,
    completed: appointments.filter((a) => a.status === "COMPLETED").length,
  };

  function formatDate(value: string) {
    return new Date(value).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  function statusClass(status: string) {
    return status.toLowerCase().replace("_", "-");
  }

  if (loading) {
    return <div className="appointments-loading">Loading appointments...</div>;
  }

  return (
    <div className="patient-appointments">
      <div className="appointments-header">
        <div>
          <span className="appointments-eyebrow">YOUR HEALTH JOURNEY</span>
          <h1>My Appointments</h1>
          <p>Manage and track all your doctor appointments.</p>
        </div>
        <div className="appointments-header-icon">
          <CalendarDays size={26} />
        </div>
      </div>

      <div className="appointment-stats">
        <div className="appointment-stat">
          <span>Total Appointments</span>
          <strong>{counts.all}</strong>
        </div>
        <div className="appointment-stat">
          <span>Upcoming</span>
          <strong>{counts.upcoming}</strong>
        </div>
        <div className="appointment-stat">
          <span>Completed</span>
          <strong>{counts.completed}</strong>
        </div>
      </div>

      <div className="appointments-toolbar">
        <h2>Appointment History</h2>
        <div className="appointment-filters">
          {(["ALL", "UPCOMING", "PAST"] as Filter[]).map((item) => (
            <button
              key={item}
              className={filter === item ? "active" : ""}
              onClick={() => setFilter(item)}
            >
              {item === "ALL"
                ? "All"
                : item === "UPCOMING"
                  ? "Upcoming"
                  : "Past"}
            </button>
          ))}
        </div>
      </div>

      {error && <div className="appointments-error">{error}</div>}

      {filteredAppointments.length === 0 ? (
        <div className="appointments-empty">
          <CalendarDays size={36} />
          <h3>No appointments found</h3>
          <p>
            Your appointments will appear here once you book a consultation.
          </p>
        </div>
      ) : (
        <div className="appointment-list">
          {filteredAppointments.map((appointment) => (
            <article className="appointment-card" key={appointment.id}>
              <div className="appointment-date-block">
                <CalendarDays size={20} />
                <strong>{formatDate(appointment.date)}</strong>
              </div>

              <div className="appointment-doctor">
                <div className="doctor-avatar">
                  <UserRound size={23} />
                </div>
                <div>
                  <h3>{appointment.doctor.user.name}</h3>
                  <p>{appointment.doctor.specialization}</p>
                </div>
              </div>

              <div className="appointment-time">
                <Clock size={17} />
                <span>
                  {appointment.startTime} – {appointment.endTime}
                </span>
              </div>

              <div className="appointment-status-area">
                <span
                  className={`appointment-status ${statusClass(appointment.status)}`}
                >
                  {appointment.status.replace("_", " ")}
                </span>
                {appointment.prescription && (
                  <span className="prescription-available">
                    <FileText size={14} /> Prescription available
                  </span>
                )}
              </div>

              {appointment.status === "BOOKED" &&
                new Date(appointment.date) >= today && (
                  <button
                    className="cancel-appointment-button"
                    disabled={cancellingId === appointment.id}
                    onClick={() => cancelAppointment(appointment.id)}
                  >
                    <XCircle size={15} />
                    {cancellingId === appointment.id
                      ? "Cancelling..."
                      : "Cancel"}
                  </button>
                )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
