import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { RefreshCw, Stethoscope } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../services/api";
import Loading from "../components/Loading";

const APPOINTMENT_STATUSES = [
  "booked",
  "checked-in",
  "in-consultation",
  "completed",
  "cancelled",
];

function formatDate(value) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return `${String(d.getUTCDate()).padStart(2, "0")}/${String(
    d.getUTCMonth() + 1
  ).padStart(2, "0")}/${d.getUTCFullYear()}`;
}

export default function DoctorPanel() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");

  const loadPanelData = async () => {
    setLoading(true);
    setError("");
    try {
      const [docRes, apptRes] = await Promise.all([
        apiRequest("/doctors"),
        apiRequest("/appointments", { token }),
      ]);
      setDoctors(docRes.doctors || []);
      setAppointments(apptRes.appointments || []);
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate("/");
        return;
      }
      setError(err.message || "Unable to load doctor panel data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPanelData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const handleToggleAvailability = async (doctor) => {
    setFeedback("");
    setError("");
    try {
      const data = await apiRequest(`/doctors/${doctor._id}`, {
        method: "PATCH",
        token,
        body: { isAvailable: !doctor.isAvailable },
      });
      setDoctors((prev) =>
        prev.map((d) => (d._id === doctor._id ? data.doctor : d))
      );
      setFeedback(
        `${data.doctor.name} is now ${
          data.doctor.isAvailable ? "available" : "unavailable"
        }. Cache invalidated.`
      );
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate("/");
        return;
      }
      setError(err.message || "Could not update doctor availability.");
    }
  };

  const handleStatusChange = async (appointmentId, newStatus) => {
    setFeedback("");
    setError("");
    try {
      const data = await apiRequest(`/appointments/${appointmentId}/status`, {
        method: "PATCH",
        token,
        body: { status: newStatus },
      });
      setAppointments((prev) =>
        prev.map((a) => (a._id === appointmentId ? data.appointment : a))
      );
      setFeedback(
        `Appointment ${data.appointment.appointmentNo} updated to '${newStatus}'.`
      );
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate("/");
        return;
      }
      setError(err.message || "Could not update appointment status.");
    }
  };

  return (
    <main className="container page-section">
      <div className="page-header">
        <div>
          <span className="page-eyebrow">Doctor Workspace</span>
          <h1 style={{ marginBottom: 0 }}>Doctor Panel</h1>
          <p className="page-subtitle">
            Manage doctor availability and update patient consultation statuses.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-outline"
          onClick={loadPanelData}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {feedback && (
        <div className="alert alert-success" role="status">
          {feedback}
        </div>
      )}

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <div className="surface-card">
          <Loading message="Loading doctor tools…" />
        </div>
      ) : (
        <div className="panel-grid">
          <section className="surface-card" aria-labelledby="availability-heading">
            <h2
              id="availability-heading"
              style={{
                fontSize: "1.2rem",
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
              }}
            >
              <Stethoscope size={20} color="#176B68" />
              Doctor Availability Controls
            </h2>

            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Doctor</th>
                    <th>Specialization</th>
                    <th>Fee</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {doctors.map((doc) => (
                    <tr key={doc._id}>
                      <td>
                        <strong>{doc.name}</strong>
                      </td>
                      <td>{doc.specialization}</td>
                      <td>₹{doc.consultationFee}</td>
                      <td>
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
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => handleToggleAvailability(doc)}
                        >
                          {doc.isAvailable ? "Mark Unavailable" : "Mark Available"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="surface-card" aria-labelledby="status-updates-heading">
            <h2 id="status-updates-heading" style={{ fontSize: "1.2rem" }}>
              Appointment Status Management
            </h2>

            {appointments.length === 0 ? (
              <p style={{ color: "var(--text-secondary)", marginBottom: 0 }}>
                No patient appointments have been booked yet.
              </p>
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Appointment No</th>
                      <th>Patient</th>
                      <th>Doctor</th>
                      <th>Date &amp; Slot</th>
                      <th>Visit</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {appointments.map((appt) => (
                      <tr key={appt._id}>
                        <td>
                          <strong>{appt.appointmentNo}</strong>
                        </td>
                        <td>{appt.patientId?.name || "Patient"}</td>
                        <td>{appt.doctorId?.name || "Doctor"}</td>
                        <td>
                          {formatDate(appt.date)} • {appt.timeSlot}
                        </td>
                        <td style={{ textTransform: "capitalize" }}>
                          {appt.visitType}
                        </td>
                        <td>
                          <select
                            aria-label={`Status for ${appt.appointmentNo}`}
                            className="form-control"
                            style={{ minWidth: "155px", padding: "0.45rem 0.65rem" }}
                            value={appt.status}
                            onChange={(e) =>
                              handleStatusChange(appt._id, e.target.value)
                            }
                          >
                            {APPOINTMENT_STATUSES.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      )}
    </main>
  );
}
