import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  CalendarPlus,
  ClipboardList,
  HelpCircle,
  LogOut,
  Moon,
  Stethoscope,
  Sun,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import NotificationBell from "./NotificationBell";

export default function NavBar() {
  const { user, token, role, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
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

          <Link
            to="/faq"
            className={`nav-link ${location.pathname === "/faq" ? "active" : ""}`}
          >
            <HelpCircle
              size={15}
              style={{ verticalAlign: "-2px", marginRight: 5 }}
            />
            FAQ
          </Link>

          <button
            type="button"
            className="theme-toggle-btn"
            onClick={toggleTheme}
            aria-label={
              theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
            }
            title={
              theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
            }
          >
            {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
            <span className="theme-toggle-label">
              {theme === "dark" ? "Light" : "Dark"}
            </span>
          </button>

          {token && <NotificationBell />}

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
