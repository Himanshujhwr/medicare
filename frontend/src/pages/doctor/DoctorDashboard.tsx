import { useEffect, useState } from "react";
import {
  CalendarDays,
  Users,
  CheckCircle2,
  Clock3,
  Stethoscope,
  Activity,
} from "lucide-react";
import api from "../../services/api";
import "./DoctorDashboard.css";
import DoctorPrescriptionForm from "./DoctorPrescriptionForm";

interface Appointment {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  status: string;
  reason?: string | null;
  patient?: {
    id: string;
    name: string;
    email: string;
    phone: string;
  };
}

function DoctorDashboard() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState("");

  const [prescriptionAppointmentId, setPrescriptionAppointmentId] = useState<
    string | null
  >(null);

  const loadQueue = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/appointments/doctor/queue");
      const result = response.data?.data;

      setAppointments(
        Array.isArray(result) ? result : (result?.appointments ?? []),
      );
    } catch {
      setError("Unable to load your appointment queue. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const updateAppointmentStatus = async (
    appointmentId: string,
    status: "COMPLETED" | "NO_SHOW",
  ) => {
    try {
      setUpdatingId(appointmentId);

      await api.patch(`/appointments/${appointmentId}/status`, { status });

      await loadQueue();
    } catch (error: any) {
      alert(
        error.response?.data?.message || "Unable to update appointment status.",
      );
    } finally {
      setUpdatingId("");
    }
  };

  useEffect(() => {
    loadQueue();
  }, []);

  const today = new Date().toLocaleDateString("en-CA");

  const todayAppointments = appointments.filter(
    (item) => item.date?.slice(0, 10) === today,
  );

  const completed = appointments.filter(
    (item) => item.status === "COMPLETED",
  ).length;

  const pending = appointments.filter(
    (item) => item.status === "BOOKED",
  ).length;

  const selectedAppointment = appointments.find(
    (appointment) => appointment.id === prescriptionAppointmentId,
  );

  const formatTime = (time: string) => {
    if (!time) return "--";

    const [hours, minutes] = time.split(":").map(Number);

    return `${hours % 12 || 12}:${String(minutes).padStart(2, "0")} ${
      hours >= 12 ? "PM" : "AM"
    }`;
  };

  return (
    <main className="doctor-dashboard">
      <header className="doctor-welcome">
        <div>
          <span className="doctor-eyebrow">DOCTOR WORKSPACE</span>
          <h1>Good day, Doctor 👋</h1>
          <p>Here's your clinical activity and appointment schedule.</p>
        </div>

        <div className="doctor-today">
          <CalendarDays size={17} />
          {new Date().toLocaleDateString("en-IN", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        </div>
      </header>

      <section className="doctor-stat-grid">
        <article className="doctor-stat-card">
          <span className="doctor-stat-icon teal">
            <CalendarDays />
          </span>
          <p>Today's appointments</p>
          <h2>{todayAppointments.length}</h2>
          <small>Scheduled consultations</small>
        </article>

        <article className="doctor-stat-card">
          <span className="doctor-stat-icon blue">
            <Users />
          </span>
          <p>Total appointments</p>
          <h2>{appointments.length}</h2>
          <small>Appointments in your queue</small>
        </article>

        <article className="doctor-stat-card">
          <span className="doctor-stat-icon green">
            <CheckCircle2 />
          </span>
          <p>Completed</p>
          <h2>{completed}</h2>
          <small>Completed consultations</small>
        </article>

        <article className="doctor-stat-card">
          <span className="doctor-stat-icon orange">
            <Clock3 />
          </span>
          <p>Awaiting consultation</p>
          <h2>{pending}</h2>
          <small>Booked appointments</small>
        </article>
      </section>

      <section className="doctor-queue-card">
        <div className="doctor-section-heading">
          <div>
            <span className="doctor-eyebrow">PATIENT MANAGEMENT</span>
            <h2>Appointment queue</h2>
            <p>Review your scheduled patient consultations.</p>
          </div>

          <button onClick={loadQueue} className="doctor-refresh">
            Refresh <Activity size={16} />
          </button>
        </div>

        {loading ? (
          <div className="doctor-empty">Loading appointments...</div>
        ) : error ? (
          <div className="doctor-error">{error}</div>
        ) : appointments.length === 0 ? (
          <div className="doctor-empty">
            <Stethoscope size={34} />
            <h3>No appointments yet</h3>
            <p>Your booked patient appointments will appear here.</p>
          </div>
        ) : (
          <div className="doctor-table-wrap">
            <table className="doctor-table">
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Reason</th>
                  <th>Status</th>
                  <th>Details</th>
                </tr>
              </thead>

              <tbody>
                {appointments.map((appointment) => (
                  <tr key={appointment.id}>
                    <td>
                      <strong>{appointment.patient?.name || "Patient"}</strong>
                      <small>{appointment.patient?.phone || "—"}</small>
                    </td>

                    <td>
                      {new Date(appointment.date).toLocaleDateString("en-IN")}
                    </td>

                    <td>{formatTime(appointment.startTime)}</td>

                    <td>{appointment.reason || "General consultation"}</td>

                    <td>
                      <span
                        className={`doctor-status ${appointment.status.toLowerCase()}`}
                      >
                        {appointment.status.replace("_", " ")}
                      </span>
                    </td>

                    <td>
                      <div className="doctor-row-actions">
                        {appointment.status === "BOOKED" && (
                          <>
                            <button
                              className="doctor-complete-button"
                              disabled={updatingId === appointment.id}
                              onClick={() =>
                                updateAppointmentStatus(
                                  appointment.id,
                                  "COMPLETED",
                                )
                              }
                            >
                              {updatingId === appointment.id
                                ? "Updating..."
                                : "Complete"}
                            </button>

                            <button
                              className="doctor-noshow-button"
                              disabled={updatingId === appointment.id}
                              onClick={() =>
                                updateAppointmentStatus(
                                  appointment.id,
                                  "NO_SHOW",
                                )
                              }
                            >
                              No-show
                            </button>
                          </>
                        )}

                        {appointment.status === "COMPLETED" && (
                          <button
                            className="doctor-complete-button"
                            onClick={() =>
                              setPrescriptionAppointmentId(appointment.id)
                            }
                          >
                            Write prescription
                          </button>
                        )}

                        {appointment.status === "NO_SHOW" && (
                          <span className="doctor-action-done">No-show</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {prescriptionAppointmentId && selectedAppointment && (
        <DoctorPrescriptionForm
          appointmentId={selectedAppointment.id}
          patientId={selectedAppointment.patient?.id || ""}
          onClose={() => setPrescriptionAppointmentId(null)}
          onSuccess={loadQueue}
        />
      )}
    </main>
  );
}

export default DoctorDashboard;
