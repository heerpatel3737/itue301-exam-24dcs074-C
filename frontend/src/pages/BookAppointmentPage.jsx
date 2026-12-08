import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  CheckCircle2,
  Clock,
  IndianRupee,
  MapPin,
  Stethoscope,
  Video,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../services/api";
import Loading from "../components/Loading";

const TIME_SLOTS = [
  "09:00",
  "09:30",
  "10:00",
  "10:30",
  "11:00",
  "11:30",
  "12:00",
  "12:30",
];

function getTodayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export default function BookAppointmentPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [doctorError, setDoctorError] = useState("");

  // Controlled form inputs
  const [doctorId, setDoctorId] = useState("");
  const [date, setDate] = useState(getTodayISO());
  const [timeSlot, setTimeSlot] = useState("09:00");
  const [visitType, setVisitType] = useState("in-person");

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [bookedAppointment, setBookedAppointment] = useState(null);

  useEffect(() => {
    let active = true;
    const fetchDoctors = async () => {
      setLoadingDoctors(true);
      setDoctorError("");
      try {
        const data = await apiRequest("/doctors");
        if (!active) return;
        const list = data.doctors || [];
        setDoctors(list);
        const firstAvailable = list.find((doc) => doc.isAvailable);
        if (firstAvailable) {
          setDoctorId(firstAvailable._id);
        }
      } catch (err) {
        if (!active) return;
        setDoctorError(err.message || "Unable to load doctors right now.");
      } finally {
        if (active) setLoadingDoctors(false);
      }
    };

    fetchDoctors();
    return () => {
      active = false;
    };
  }, []);

  // Calculated during render from selected doctor and visitType (never stored in state)
  const selectedDoctor = doctors.find((d) => d._id === doctorId) || null;
  const payableFee = selectedDoctor
    ? visitType === "video"
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError("");
    setBookedAppointment(null);

    if (!doctorId) {
      setSubmitError("Please select a doctor.");
      return;
    }

    setSubmitting(true);
    try {
      const data = await apiRequest("/appointments", {
        method: "POST",
        token,
        body: {
          doctorId,
          date,
          timeSlot,
          visitType,
        },
      });
      setBookedAppointment(data.appointment);
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate("/");
        return;
      }
      setSubmitError(err.message || "Could not book appointment.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="container page-section">
      <div className="page-header">
        <div>
          <span className="page-eyebrow">Book Consultation</span>
          <h1 style={{ marginBottom: 0 }}>Book your consultation with ease.</h1>
          <p className="page-subtitle">
            Choose your preferred specialist, select a convenient morning slot,
            and decide between an in-person clinic visit or a video consultation.
          </p>
        </div>
        <Link to="/my-appointments" className="btn btn-secondary">
          View My Appointments
        </Link>
      </div>

      {loadingDoctors ? (
        <div className="surface-card">
          <Loading message="Loading available doctors..." />
        </div>
      ) : doctorError ? (
        <div className="alert alert-error" role="alert">
          {doctorError}
        </div>
      ) : (
        <div className="booking-layout">
          <section aria-labelledby="select-doctor-heading">
            <h2 id="select-doctor-heading" style={{ fontSize: "1.2rem", marginBottom: "1rem" }}>
              1. Select a Specialist
            </h2>
            {doctors.length === 0 ? (
              <div className="surface-card">
                <p style={{ margin: 0, color: "var(--text-secondary)" }}>
                  No doctors are currently listed. Please run the seed script or check back soon.
                </p>
              </div>
            ) : (
              <div className="doctor-grid">
                {doctors.map((doc) => {
                  const isSelected = doc._id === doctorId;
                  return (
                    <button
                      key={doc._id}
                      type="button"
                      disabled={!doc.isAvailable}
                      className={`doctor-card ${isSelected ? "selected" : ""}`}
                      onClick={() => setDoctorId(doc._id)}
                    >
                      <div className="doctor-avatar" aria-hidden="true">
                        <Stethoscope size={20} />
                      </div>
                      <h3 style={{ fontSize: "1.02rem", marginBottom: "0.2rem" }}>
                        {doc.name}
                      </h3>
                      <p
                        style={{
                          margin: "0 0 0.75rem",
                          fontSize: "0.88rem",
                          color: "var(--text-secondary)",
                        }}
                      >
                        {doc.specialization}
                      </p>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: "0.5rem",
                        }}
                      >
                        <strong style={{ color: "var(--brand-teal)" }}>
                          ₹{doc.consultationFee}
                        </strong>
                        <span
                          className="status-badge"
                          style={
                            doc.isAvailable
                              ? { backgroundColor: "#dcefeb", color: "#176b68" }
                              : { backgroundColor: "#eef1f2", color: "#5b676d" }
                          }
                        >
                          {doc.isAvailable ? "Available" : "Unavailable"}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          <section className="surface-card" aria-labelledby="booking-details-heading">
            <h2 id="booking-details-heading" style={{ fontSize: "1.2rem", marginBottom: "1.1rem" }}>
              2. Appointment Details
            </h2>

            {bookedAppointment && (
              <div className="alert alert-success" role="status">
                <div style={{ display: "flex", alignItems: "flex-start", gap: "0.6rem" }}>
                  <CheckCircle2 size={20} style={{ flexShrink: 0, marginTop: 2 }} />
                  <div>
                    <strong>Appointment confirmed!</strong>
                    <div style={{ marginTop: "0.25rem" }}>
                      Appointment Number:{" "}
                      <strong>{bookedAppointment.appointmentNo}</strong>
                    </div>
                    <div style={{ marginTop: "0.5rem" }}>
                      <Link
                        to="/my-appointments"
                        style={{ fontWeight: 700, textDecoration: "underline" }}
                      >
                        Track in My Appointments
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {submitError && (
              <div className="alert alert-error" role="alert">
                {submitError}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="doctor-select" className="form-label">
                  Doctor
                </label>
                <select
                  id="doctor-select"
                  className="form-control"
                  value={doctorId}
                  onChange={(e) => setDoctorId(e.target.value)}
                  required
                >
                  <option value="" disabled>
                    Select a doctor
                  </option>
                  {doctors.map((doc) => (
                    <option
                      key={doc._id}
                      value={doc._id}
                      disabled={!doc.isAvailable}
                    >
                      {doc.name} — {doc.specialization} (₹{doc.consultationFee})
                      {!doc.isAvailable ? " [Unavailable]" : ""}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="appointment-date" className="form-label">
                  Consultation Date
                </label>
                <input
                  id="appointment-date"
                  type="date"
                  className="form-control"
                  min={getTodayISO()}
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="time-slot-select" className="form-label">
                  <Clock size={14} style={{ verticalAlign: "-2px", marginRight: 4 }} />
                  Time Slot
                </label>
                <div className="slot-grid" role="group" aria-label="Time slot selection">
                  {TIME_SLOTS.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      className={`slot-pill ${timeSlot === slot ? "selected" : ""}`}
                      onClick={() => setTimeSlot(slot)}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
                <select
                  id="time-slot-select"
                  className="form-control"
                  style={{ marginTop: "0.6rem" }}
                  value={timeSlot}
                  onChange={(e) => setTimeSlot(e.target.value)}
                  aria-label="Time slot dropdown"
                >
                  {TIME_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="visit-type-select" className="form-label">
                  Visit Type
                </label>
                <div className="visit-type-grid">
                  <button
                    type="button"
                    className={`visit-option ${
                      visitType === "in-person" ? "selected" : ""
                    }`}
                    onClick={() => setVisitType("in-person")}
                  >
                    <MapPin size={17} color="#176B68" />
                    <strong style={{ display: "block", marginTop: "0.3rem" }}>
                      In-person
                    </strong>
                    <span style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>
                      100% clinic fee
                    </span>
                  </button>

                  <button
                    type="button"
                    className={`visit-option ${
                      visitType === "video" ? "selected" : ""
                    }`}
                    onClick={() => setVisitType("video")}
                  >
                    <Video size={17} color="#176B68" />
                    <strong style={{ display: "block", marginTop: "0.3rem" }}>
                      Video
                    </strong>
                    <span style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>
                      80% fee (save 20%)
                    </span>
                  </button>
                </div>
                <select
                  id="visit-type-select"
                  className="form-control"
                  style={{ marginTop: "0.6rem" }}
                  value={visitType}
                  onChange={(e) => setVisitType(e.target.value)}
                  aria-label="Visit type dropdown"
                >
                  <option value="in-person">In-person</option>
                  <option value="video">Video</option>
                </select>
              </div>

              <div className="fee-summary-box">
                <div>
                  <span
                    style={{
                      display: "block",
                      fontSize: "0.82rem",
                      color: "#6b4e2e",
                      fontWeight: 600,
                    }}
                  >
                    Payable Consultation Fee
                  </span>
                  <span style={{ fontSize: "0.78rem", color: "#6b4e2e" }}>
                    {visitType === "video"
                      ? "Video discount (20% off) applied"
                      : "Standard in-person clinic fee"}
                  </span>
                </div>
                <div
                  className="fee-amount"
                  style={{ display: "flex", alignItems: "center" }}
                >
                  <IndianRupee size={20} />
                  {payableFee}
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                style={{ width: "100%" }}
                disabled={submitting || !selectedDoctor || !selectedDoctor.isAvailable}
              >
                {submitting ? "Booking appointment..." : "Confirm Appointment"}
              </button>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}
