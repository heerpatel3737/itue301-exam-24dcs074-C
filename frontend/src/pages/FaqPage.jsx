import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import FaqSection from "../components/FaqSection";

export default function FaqPage() {
  const { token, role } = useAuth();

  return (
    <main className="container page-section">
      <div className="page-header">
        <div>
          <span className="page-eyebrow">Help Centre</span>
          <h1 style={{ marginBottom: 0 }}>MediSlot FAQ</h1>
          <p className="page-subtitle">
            Quick answers about appointments, scheduling, video visits, and
            consultation fees.
          </p>
        </div>

        <Link
          to={token ? (role === "doctor" ? "/doctor" : "/book") : "/"}
          className="btn btn-primary"
        >
          {token
            ? role === "doctor"
              ? "Go to Doctor Panel"
              : "Book Appointment"
            : "Back to Sign In"}
        </Link>
      </div>

      <FaqSection />
    </main>
  );
}
