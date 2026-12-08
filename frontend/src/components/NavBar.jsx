import { Link, useLocation, useNavigate } from "react-router-dom";
import { CalendarPlus, ClipboardList, LogOut, Stethoscope } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function NavBar() {
  const { user, token, role, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand-link" aria-label="MediSlot Home">
          <div className="brand-mark" aria-hidden="true">
            M
          </div>
          <div>
            <span className="brand-title">MediSlot</span>
            <span className="brand-tagline">Care, on your time.</span>
          </div>
        </Link>

        <nav className="nav-links" aria-label="Primary navigation">
          {!token && (
            <Link
              to="/"
              className={`nav-link ${location.pathname === "/" ? "active" : ""}`}
            >
              Sign In
            </Link>
          )}

          {token && role === "patient" && (
            <>
              <Link
                to="/book"
                className={`nav-link ${
                  location.pathname === "/book" ? "active" : ""
                }`}
              >
                <CalendarPlus
                  size={15}
                  style={{ verticalAlign: "-2px", marginRight: 5 }}
                />
                Book Appointment
              </Link>
              <Link
                to="/my-appointments"
                className={`nav-link ${
                  location.pathname === "/my-appointments" ? "active" : ""
                }`}
              >
                <ClipboardList
                  size={15}
                  style={{ verticalAlign: "-2px", marginRight: 5 }}
                />
                My Appointments
              </Link>
            </>
          )}

          {token && role === "doctor" && (
            <Link
              to="/doctor"
              className={`nav-link ${
                location.pathname === "/doctor" ? "active" : ""
              }`}
            >
              <Stethoscope
                size={15}
                style={{ verticalAlign: "-2px", marginRight: 5 }}
              />
              Doctor Panel
            </Link>
          )}

          {token && user && (
            <>
              <span className="nav-user-pill">
                <span>{user.name}</span>
                <span className="role-chip">{role}</span>
              </span>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={handleLogout}
              >
                <LogOut size={15} />
                Logout
              </button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
