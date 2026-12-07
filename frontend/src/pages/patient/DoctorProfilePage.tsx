import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  Clock3,
  IndianRupee,
  Stethoscope,
  UserRound,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import { getDoctorById, type Doctor } from "../../services/doctor.service";
import {
  getAvailableSlots,
  bookAppointment,
  type AvailableSlot,
} from "../../services/appointment.service";
import "./DoctorProfilePage.css";

function getLocalDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatTime(time: string) {
  const [hours, minutes] = time.split(":").map(Number);
  const suffix = hours >= 12 ? "PM" : "AM";
  const displayHours = hours % 12 || 12;
  return `${displayHours}:${String(minutes).padStart(2, "0")} ${suffix}`;
}

function DoctorProfilePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [date, setDate] = useState(getLocalDate());
  const [slots, setSlots] = useState<AvailableSlot[]>([]);
  const [selectedSlot, setSelectedSlot] = useState("");
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [slotsError, setSlotsError] = useState("");

  const [reason, setReason] = useState("");
  const [booking, setBooking] = useState(false);
  const [bookingError, setBookingError] = useState("");
  const [bookingSuccess, setBookingSuccess] = useState("");
  const [slotsRefresh, setSlotsRefresh] = useState(0);

  useEffect(() => {
    let active = true;

    async function fetchDoctor() {
      if (!id) {
        setError("Invalid doctor profile.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");
        const result = await getDoctorById(id);
        if (active) setDoctor(result.data);
      } catch (err: any) {
        if (active) {
          setError(
            err.response?.data?.message || "Unable to load doctor profile.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchDoctor();

    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    if (!id || !date) return;

    let active = true;

    async function fetchSlots() {
      try {
        setSlotsLoading(true);
        setSlotsError("");
        setSelectedSlot("");

        const result = await getAvailableSlots(id!, date);

        if (active) setSlots(result.data);
      } catch (err: any) {
        if (active) {
          setSlots([]);
          setSlotsError(
            err.response?.data?.message || "Unable to load available slots.",
          );
        }
      } finally {
        if (active) setSlotsLoading(false);
      }
    }

    fetchSlots();

    return () => {
      active = false;
    };
  }, [id, date, slotsRefresh]);

  async function handleBooking() {
    if (!id || !selectedSlot) {
      setBookingError("Please select an appointment slot.");
      return;
    }

    try {
      setBooking(true);
      setBookingError("");
      setBookingSuccess("");

      const result = await bookAppointment({
        doctorId: id,
        date,
        startTime: selectedSlot,
        reason: reason.trim() || undefined,
      });

      setBookingSuccess(
        `Appointment confirmed! Your appointment ID is ${result.data.id}.`,
      );
      setSelectedSlot("");
      setReason("");

      // Refresh slots because the selected slot is now booked.
      const refreshed = await getAvailableSlots(id, date);
      setSlots(refreshed.data);
    } catch (err: any) {
      const status = err.response?.status;
      const message = err.response?.data?.message;

      if (status === 401) {
        setBookingError("Your session has expired. Please log in again.");
      } else if (status === 403) {
        setBookingError("Only patient accounts can book appointments.");
      } else if (status === 409) {
        setBookingError(
          message || "This slot has just been booked. Please select another.",
        );

        // Refresh availability after a booking conflict.
        try {
          const refreshed = await getAvailableSlots(id, date);
          setSlots(refreshed.data);
          setSelectedSlot("");
        } catch {
          // Keep the original booking error visible.
        }
      } else {
        setBookingError(message || "Booking failed. Please try again.");
      }
    } finally {
      setBooking(false);
    }
  }

  if (loading) {
    return (
      <div className="profile-state">
        <div className="profile-spinner" />
        <p>Loading doctor profile...</p>
      </div>
    );
  }

  if (error || !doctor) {
    return (
      <div className="profile-state">
        <h2>Doctor profile unavailable</h2>
        <p>{error || "Doctor not found."}</p>
        <button onClick={() => navigate("/doctors")}>Back to doctors</button>
      </div>
    );
  }

  const doctorName = doctor.user.name;

  return (
    <div className="doctor-profile-page">
      <header className="profile-header">
        <button
          className="profile-back-button"
          onClick={() => navigate("/doctors")}
        >
          <ArrowLeft size={18} />
          Back to doctors
        </button>

        <div className="profile-brand">
          <Stethoscope size={21} />
          MediCare
        </div>
      </header>

      <main className="profile-content">
        <section className="profile-hero">
          <div className="profile-avatar">
            {doctorName
              .split(" ")
              .slice(0, 2)
              .map((part) => part[0])
              .join("")
              .toUpperCase()}
          </div>

          <div className="profile-hero-info">
            <span className="profile-eyebrow">HEALTHCARE PROFESSIONAL</span>
            <h1>{doctorName}</h1>
            <p className="profile-specialization">{doctor.specialization}</p>
            <p className="profile-qualification">{doctor.qualification}</p>
            <span className="profile-availability">
              <span />
              Available for appointments
            </span>
          </div>
        </section>

        <section className="profile-details-grid">
          <article className="profile-detail-card">
            <UserRound size={21} />
            <span>Experience</span>
            <strong>{doctor.experience} years</strong>
          </article>

          <article className="profile-detail-card">
            <IndianRupee size={21} />
            <span>Consultation fee</span>
            <strong>
              ₹{Number(doctor.consultationFee).toLocaleString("en-IN")}
            </strong>
          </article>

          <article className="profile-detail-card">
            <Clock3 size={21} />
            <span>Appointment duration</span>
            <strong>{doctor.slotDuration} minutes</strong>
          </article>
        </section>

        <section className="profile-information">
          <div className="profile-section-heading">
            <h2>About the doctor</h2>
          </div>
          <p>
            {doctor.bio || "No additional information is currently available."}
          </p>
        </section>

        <section className="profile-information">
          <div className="profile-section-heading">
            <CalendarDays size={20} />
            <h2>Consultation timings</h2>
          </div>

          <div className="profile-timing">
            <span>Available hours</span>
            <strong>
              {formatTime(doctor.availableFrom)} –{" "}
              {formatTime(doctor.availableTo)}
            </strong>
          </div>

          <p className="profile-timing-note">
            Appointment slots depend on the doctor's schedule and existing
            bookings.
          </p>
        </section>

        <section className="profile-booking-panel" id="appointment-booking">
          <div className="booking-heading">
            <span>BOOK YOUR VISIT</span>
            <h2>Choose your appointment</h2>
            <p>Select a date to see the doctor's live available time slots.</p>
          </div>

          <div className="booking-date-field">
            <label htmlFor="appointment-date">
              <CalendarDays size={17} />
              Appointment date
            </label>
            <input
              id="appointment-date"
              type="date"
              min={getLocalDate()}
              value={date}
              onChange={(event) => {
                setDate(event.target.value);
                setBookingError("");
                setBookingSuccess("");
              }}
            />
          </div>

          <div className="booking-slots-heading">
            <h3>Available time slots</h3>
            {date && <span>{date}</span>}
          </div>

          {slotsLoading ? (
            <div className="booking-state">
              <div className="profile-spinner" />
              <p>Checking live availability...</p>
            </div>
          ) : slotsError ? (
            <div className="booking-message error">
              <AlertCircle size={18} />
              {slotsError}
              <button
                type="button"
                onClick={() => setSlotsRefresh((value) => value + 1)}
              >
                <RefreshCw size={15} />
                Retry
              </button>
            </div>
          ) : slots.length === 0 ? (
            <div className="booking-empty">
              <CalendarDays size={25} />
              <strong>No slots available</strong>
              <p>Please select another date to check availability.</p>
            </div>
          ) : (
            <div className="booking-slot-grid">
              {slots.map((slot) => (
                <button
                  type="button"
                  key={slot.startTime}
                  className={
                    selectedSlot === slot.startTime
                      ? "booking-slot selected"
                      : "booking-slot"
                  }
                  onClick={() => {
                    setSelectedSlot(slot.startTime);
                    setBookingError("");
                    setBookingSuccess("");
                  }}
                  disabled={booking}
                >
                  <span>{formatTime(slot.startTime)}</span>
                  <small>{formatTime(slot.endTime)}</small>
                </button>
              ))}
            </div>
          )}

          <div className="booking-reason-field">
            <label htmlFor="appointment-reason">
              Reason for consultation <span>(optional)</span>
            </label>
            <textarea
              id="appointment-reason"
              rows={3}
              maxLength={500}
              placeholder="Briefly describe the reason for your visit..."
              value={reason}
              onChange={(event) => setReason(event.target.value)}
            />
            <small>{reason.length}/500 characters</small>
          </div>

          <div className="booking-summary">
            <div>
              <span>Consultation fee</span>
              <strong>
                ₹{Number(doctor.consultationFee).toLocaleString("en-IN")}
              </strong>
            </div>
            <div>
              <span>Selected appointment</span>
              <strong>
                {selectedSlot
                  ? `${date} · ${formatTime(selectedSlot)}`
                  : "Select a time slot"}
              </strong>
            </div>
          </div>

          {bookingError && (
            <div className="booking-message error">
              <AlertCircle size={18} />
              {bookingError}
            </div>
          )}

          {bookingSuccess && (
            <div className="booking-message success">
              <CheckCircle2 size={18} />
              {bookingSuccess}
              <button type="button" onClick={() => navigate("/patient")}>
                Go to dashboard
              </button>
            </div>
          )}

          <button
            type="button"
            className="booking-confirm-button"
            disabled={!selectedSlot || booking || slotsLoading}
            onClick={handleBooking}
          >
            {booking ? (
              "Confirming appointment..."
            ) : (
              <>
                <CalendarDays size={18} />
                Confirm appointment
              </>
            )}
          </button>

          <p className="booking-secure-note">
            Your appointment will be confirmed after successful booking.
          </p>
        </section>
      </main>
    </div>
  );
}

export default DoctorProfilePage;
