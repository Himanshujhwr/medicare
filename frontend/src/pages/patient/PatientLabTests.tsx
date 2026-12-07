import { useEffect, useState } from "react";
import {
  FlaskConical,
  CalendarDays,
  Clock,
  FileText,
  CheckCircle2,
  RefreshCw,
  X,
} from "lucide-react";
import api from "../../services/api";
import "./PatientLabTests.css";

interface LabTest {
  id: string;
  name: string;
  description?: string | null;
  price: number | string;
  duration?: string | null;
}

interface LabBooking {
  id: string;
  date: string;
  status: "BOOKED" | "SAMPLE_COLLECTED" | "COMPLETED" | "CANCELLED";
  reportUrl?: string | null;
  labTest: LabTest;
  doctor?: {
    id: string;
    user?: {
      name: string;
    };
  } | null;
}

function getLocalDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function formatPrice(price: number | string) {
  return Number(price).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  });
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function statusClass(status: string) {
  return status.toLowerCase().replace("_", "-");
}

export default function PatientLabTests() {
  const [tests, setTests] = useState<LabTest[]>([]);
  const [bookings, setBookings] = useState<LabBooking[]>([]);
  const [selectedDates, setSelectedDates] = useState<Record<string, string>>(
    {},
  );
  const [bookingId, setBookingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [activeTab, setActiveTab] = useState<"CATALOGUE" | "BOOKINGS">(
    "CATALOGUE",
  );

  async function loadData() {
    try {
      setLoading(true);
      setError("");

      const [testResponse, bookingResponse] = await Promise.all([
        api.get("/lab-tests"),
        api.get("/lab-tests/my"),
      ]);

      setTests(testResponse.data.data || []);
      setBookings(bookingResponse.data.data || []);
    } catch (err: any) {
      setError(
        err.response?.data?.message || "Unable to load lab test information.",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function bookTest(testId: string) {
    const date = selectedDates[testId];

    if (!date) {
      setError("Please select a date before booking.");
      return;
    }

    try {
      setBookingId(testId);
      setError("");
      setSuccess("");

      const response = await api.post("/lab-tests/book", {
        labTestId: testId,
        date,
      });

      setSuccess(response.data.message || "Lab test booked successfully.");

      await loadData();
      setActiveTab("BOOKINGS");
    } catch (err: any) {
      const message = err.response?.data?.message;

      setError(
        message === "PAST_DATE_NOT_ALLOWED"
          ? "Past dates cannot be selected. Please choose another date."
          : message || "Unable to book this lab test.",
      );
    } finally {
      setBookingId(null);
    }
  }

  const completedCount = bookings.filter(
    (booking) => booking.status === "COMPLETED",
  ).length;

  const pendingCount = bookings.filter(
    (booking) =>
      booking.status === "BOOKED" || booking.status === "SAMPLE_COLLECTED",
  ).length;

  return (
    <div className="patient-lab-tests">
      <div className="lab-header">
        <div>
          <span className="lab-eyebrow">MEDICARE DIAGNOSTICS</span>
          <h1>Lab Tests</h1>
          <p>Book diagnostic tests and access your laboratory reports.</p>
        </div>

        <button
          className="lab-refresh-button"
          onClick={loadData}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <div className="lab-stats">
        <div className="lab-stat">
          <div className="lab-stat-icon">
            <FlaskConical size={21} />
          </div>
          <div>
            <span>Available Tests</span>
            <strong>{tests.length}</strong>
          </div>
        </div>

        <div className="lab-stat">
          <div className="lab-stat-icon">
            <CalendarDays size={21} />
          </div>
          <div>
            <span>Total Bookings</span>
            <strong>{bookings.length}</strong>
          </div>
        </div>

        <div className="lab-stat">
          <div className="lab-stat-icon">
            <CheckCircle2 size={21} />
          </div>
          <div>
            <span>Reports Ready</span>
            <strong>{completedCount}</strong>
          </div>
        </div>
      </div>

      {error && (
        <div className="lab-message error">
          {error}
          <button onClick={() => setError("")}>
            <X size={15} />
          </button>
        </div>
      )}

      {success && (
        <div className="lab-message success">
          {success}
          <button onClick={() => setSuccess("")}>
            <X size={15} />
          </button>
        </div>
      )}

      <div className="lab-tabs">
        <button
          className={activeTab === "CATALOGUE" ? "active" : ""}
          onClick={() => setActiveTab("CATALOGUE")}
        >
          <FlaskConical size={16} />
          Available Tests
        </button>

        <button
          className={activeTab === "BOOKINGS" ? "active" : ""}
          onClick={() => setActiveTab("BOOKINGS")}
        >
          <CalendarDays size={16} />
          My Bookings
          <span>{bookings.length}</span>
        </button>
      </div>

      {loading ? (
        <div className="lab-empty">Loading lab information...</div>
      ) : activeTab === "CATALOGUE" ? (
        tests.length === 0 ? (
          <div className="lab-empty">
            <FlaskConical size={40} />
            <h3>No tests available</h3>
            <p>Available diagnostic tests will appear here.</p>
          </div>
        ) : (
          <div className="lab-test-grid">
            {tests.map((test) => (
              <article className="lab-test-card" key={test.id}>
                <div className="lab-test-icon">
                  <FlaskConical size={25} />
                </div>

                <span className="lab-test-label">DIAGNOSTIC TEST</span>
                <h3>{test.name}</h3>

                <p className="lab-test-description">
                  {test.description || "Diagnostic laboratory investigation."}
                </p>

                <div className="lab-test-duration">
                  <Clock size={15} />
                  {test.duration || "Turnaround time not specified"}
                </div>

                <div className="lab-test-price">
                  <span>Test price</span>
                  <strong>{formatPrice(test.price)}</strong>
                </div>

                <div className="lab-booking-controls">
                  <label htmlFor={`lab-date-${test.id}`}>Preferred date</label>

                  <input
                    id={`lab-date-${test.id}`}
                    type="date"
                    min={getLocalDate()}
                    value={selectedDates[test.id] || ""}
                    onChange={(event) =>
                      setSelectedDates((current) => ({
                        ...current,
                        [test.id]: event.target.value,
                      }))
                    }
                  />

                  <button
                    disabled={!selectedDates[test.id] || bookingId === test.id}
                    onClick={() => bookTest(test.id)}
                  >
                    {bookingId === test.id ? "Booking..." : "Book This Test"}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )
      ) : bookings.length === 0 ? (
        <div className="lab-empty">
          <CalendarDays size={40} />
          <h3>No lab bookings yet</h3>
          <p>Book a diagnostic test to see your bookings here.</p>
          <button onClick={() => setActiveTab("CATALOGUE")}>
            Explore Tests
          </button>
        </div>
      ) : (
        <div className="lab-booking-list">
          <div className="lab-bookings-heading">
            <div>
              <h2>My Lab Bookings</h2>
              <p>
                {pendingCount} pending · {completedCount} completed
              </p>
            </div>
          </div>

          {bookings.map((booking) => (
            <article className="lab-booking-card" key={booking.id}>
              <div className="lab-booking-icon">
                <FlaskConical size={23} />
              </div>

              <div className="lab-booking-info">
                <h3>{booking.labTest.name}</h3>

                <p>
                  {booking.labTest.description || "Diagnostic laboratory test"}
                </p>

                <div className="lab-booking-meta">
                  <span>
                    <CalendarDays size={14} />
                    {formatDate(booking.date)}
                  </span>

                  {booking.labTest.duration && (
                    <span>
                      <Clock size={14} />
                      {booking.labTest.duration}
                    </span>
                  )}
                </div>

                <small>
                  {booking.doctor?.user?.name
                    ? `Ordered by Dr. ${booking.doctor.user.name}`
                    : "Self-booked by patient"}
                </small>
              </div>

              <div className="lab-booking-right">
                <span
                  className={`lab-booking-status ${statusClass(
                    booking.status,
                  )}`}
                >
                  {booking.status.replace("_", " ")}
                </span>

                <strong>{formatPrice(booking.labTest.price)}</strong>

                {booking.status === "COMPLETED" && booking.reportUrl && (
                  <a
                    className="lab-report-link"
                    href={booking.reportUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <FileText size={15} />
                    View Report
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
