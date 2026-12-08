import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  CalendarDays,
  CalendarPlus,
  CheckCircle2,
  Clock,
  XCircle,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../services/api";
import { pushNotification } from "../utils/notifications";
import AppointmentCard from "../components/AppointmentCard";
import AppointmentFeedback from "../components/AppointmentFeedback";
import Loading from "../components/Loading";

export default function MyAppointmentsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionMessage, setActionMessage] = useState("");

  const [statusFilter, setStatusFilter] = useState("All");
  const [visitTypeFilter, setVisitTypeFilter] = useState("All");

  useEffect(() => {
    let active = true;
    const fetchAppointments = async () => {
      setLoading(true);
      setError("");
      try {
        const data = await apiRequest("/appointments/my", { token });
        if (!active) return;
        setAppointments(data.appointments || []);
      } catch (err) {
        if (!active) return;
        if (err.status === 401) {
          logout();
          navigate("/");
          return;
        }
        setError("Unable to load your appointments. Please try again.");
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchAppointments();
    return () => {
      active = false;
    };
  }, [token, logout, navigate]);

  const handleCancel = async (appointmentNo) => {
    setActionMessage("");
    const target = appointments.find((a) => a.appointmentNo === appointmentNo);
    if (!target) return;

    try {
      const data = await apiRequest(`/appointments/${target._id}/cancel`, {
        method: "PATCH",
        token,
      });

      const updated = data.appointment;
      setAppointments((prev) =>
        prev.map((item) => (item._id === updated._id ? updated : item))
      );
      setActionMessage(`Appointment ${appointmentNo} has been cancelled.`);
      pushNotification({
        title: `Appointment Cancelled (${appointmentNo})`,
        message: `Your slot with ${updated.doctorId?.name || "your doctor"} has been released.`,
      });
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate("/");
        return;
      }
      setError(err.message || "Unable to cancel appointment.");
    }
  };

  // Combined client-side filtering without additional API requests
  const filteredAppointments = appointments.filter((appt) => {
    const matchesStatus =
      statusFilter === "All" || appt.status === statusFilter;
    const matchesVisitType =
      visitTypeFilter === "All" || appt.visitType === visitTypeFilter;
    return matchesStatus && matchesVisitType;
  });

  // Appointment statistics derived directly from the logged-in patient's actual data
  const totalAppointments = appointments.length;
  const upcomingAppointments = appointments.filter((a) =>
    ["booked", "checked-in", "in-consultation"].includes(a.status)
  ).length;
  const completedVisits = appointments.filter(
    (a) => a.status === "completed"
  ).length;
  const cancelledAppointments = appointments.filter(
    (a) => a.status === "cancelled"
  ).length;

  return (
    <main className="container page-section">
      <div className="page-header">
        <div>
          <span className="page-eyebrow">Patient Schedule</span>
          <h1 style={{ marginBottom: 0 }}>My Appointments</h1>
          <p className="page-subtitle">
            Review upcoming and past consultations, filter by status or visit
            type, and manage eligible bookings.
          </p>
        </div>

        <Link to="/book" className="btn btn-primary">
          <CalendarPlus size={17} />
          New Appointment
        </Link>
      </div>

      <section className="stats-grid" aria-label="Appointment statistics">
        <div className="stat-card">
          <div className="stat-icon stat-icon-total" aria-hidden="true">
            <CalendarDays size={20} />
          </div>
          <div>
            <span className="stat-label">Total Appointments</span>
            <strong className="stat-value">{totalAppointments}</strong>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon stat-icon-upcoming" aria-hidden="true">
            <Clock size={20} />
          </div>
          <div>
            <span className="stat-label">Upcoming</span>
            <strong className="stat-value">{upcomingAppointments}</strong>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon stat-icon-completed" aria-hidden="true">
            <CheckCircle2 size={20} />
          </div>
          <div>
            <span className="stat-label">Completed Visits</span>
            <strong className="stat-value">{completedVisits}</strong>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon stat-icon-cancelled" aria-hidden="true">
            <XCircle size={20} />
          </div>
          <div>
            <span className="stat-label">Cancelled</span>
            <strong className="stat-value">{cancelledAppointments}</strong>
          </div>
        </div>
      </section>

      <div className="filters-bar" aria-label="Appointment filters">
        <div className="filter-field">
          <label htmlFor="status-filter" className="form-label">
            Status
          </label>
          <select
            id="status-filter"
            className="form-control"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All</option>
            <option value="booked">booked</option>
            <option value="checked-in">checked-in</option>
            <option value="in-consultation">in-consultation</option>
            <option value="completed">completed</option>
            <option value="cancelled">cancelled</option>
          </select>
        </div>

        <div className="filter-field">
          <label htmlFor="visit-type-filter" className="form-label">
            Visit Type
          </label>
          <select
            id="visit-type-filter"
            className="form-control"
            value={visitTypeFilter}
            onChange={(e) => setVisitTypeFilter(e.target.value)}
          >
            <option value="All">All</option>
            <option value="in-person">in-person</option>
            <option value="video">video</option>
          </select>
        </div>
      </div>

      {actionMessage && (
        <div className="alert alert-info" role="status">
          {actionMessage}
        </div>
      )}

      {loading ? (
        <div className="surface-card">
          <Loading message="Loading your appointments..." />
        </div>
      ) : error ? (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      ) : filteredAppointments.length === 0 ? (
        <div className="surface-card" style={{ textAlign: "center", padding: "2.5rem" }}>
          <h2 style={{ fontSize: "1.15rem", marginBottom: "0.45rem" }}>
            No appointments match your current selection
          </h2>
          <p style={{ color: "var(--text-secondary)", marginBottom: "1.25rem" }}>
            {appointments.length === 0
              ? "You haven't booked an appointment yet."
              : "Try adjusting the status or visit type filter."}
          </p>
          <Link to="/book" className="btn btn-primary">
            Book an Appointment
          </Link>
        </div>
      ) : (
        <div className="appointments-grid">
          {filteredAppointments.map((appt) => (
            <div key={appt._id} className="appointment-item-wrap">
              <AppointmentCard
                appointmentNo={appt.appointmentNo}
                doctorName={appt.doctorId?.name || "Clinic Doctor"}
                date={appt.date}
                timeSlot={appt.timeSlot}
                visitType={appt.visitType}
                status={appt.status}
                fee={appt.fee}
                onCancel={handleCancel}
              />
              {appt.status === "completed" && (
                <AppointmentFeedback
                  appointmentNo={appt.appointmentNo}
                  doctorName={appt.doctorId?.name || "Clinic Doctor"}
                />
              )}
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
