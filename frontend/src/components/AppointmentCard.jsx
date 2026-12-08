import { Calendar, Clock, IndianRupee, MapPin, Video } from "lucide-react";

const STATUS_STYLE_MAP = {
  booked: {
    backgroundColor: "#e8f2ff",
    color: "#1d4ed8",
  },
  "checked-in": {
    backgroundColor: "#dcefeb",
    color: "#176b68",
  },
  "in-consultation": {
    backgroundColor: "#fff4e5",
    color: "#c25900",
  },
  completed: {
    backgroundColor: "#e8f8ee",
    color: "#157347",
  },
  cancelled: {
    backgroundColor: "#eef1f2",
    color: "#5b676d",
  },
};

function formatDateDDMMYYYY(value) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  const day = String(d.getUTCDate()).padStart(2, "0");
  const month = String(d.getUTCMonth() + 1).padStart(2, "0");
  const year = d.getUTCFullYear();
  return `${day}/${month}/${year}`;
}

export default function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) {
  const badgeStyle = STATUS_STYLE_MAP[status] || STATUS_STYLE_MAP.cancelled;
  const isVideo = visitType === "video";

  return (
    <article className="appointment-card">
      <div>
        <div className="appointment-top">
          <div>
            <div className="appointment-no">#{appointmentNo}</div>
            <h3 style={{ margin: "0.25rem 0 0.25rem", fontSize: "1.1rem" }}>
              {doctorName}
            </h3>
          </div>
          <span className="status-badge" style={badgeStyle}>
            {status}
          </span>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
            marginTop: "0.45rem",
            marginBottom: "0.9rem",
          }}
        >
          {isVideo ? (
            <span className="video-tag">
              <Video size={12} />
              VIDEO
            </span>
          ) : (
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.3rem",
                fontSize: "0.8rem",
                color: "var(--text-secondary)",
                fontWeight: 500,
              }}
            >
              <MapPin size={13} />
              In-person Visit
            </span>
          )}
        </div>

        <div className="appointment-meta">
          <div className="meta-item">
            <Calendar size={15} />
            <strong>{formatDateDDMMYYYY(date)}</strong>
          </div>
          <div className="meta-item">
            <Clock size={15} />
            <strong>{timeSlot}</strong>
          </div>
        </div>
      </div>

      <div className="appointment-footer">
        <div style={{ display: "flex", alignItems: "center", gap: "0.2rem" }}>
          <IndianRupee size={15} color="#183b3c" />
          <strong style={{ fontSize: "1.05rem" }}>{fee}</strong>
          <span style={{ fontSize: "0.82rem", color: "var(--text-secondary)" }}>
            Fee
          </span>
        </div>

        {status === "booked" && (
          <button
            type="button"
            className="btn btn-danger-outline btn-sm"
            onClick={() => onCancel(appointmentNo)}
          >
            Cancel
          </button>
        )}
      </div>
    </article>
  );
}
