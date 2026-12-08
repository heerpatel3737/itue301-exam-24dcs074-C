import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Calendar, Clock, ShieldCheck, Stethoscope, Video } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../services/api";
import DoctorProfileCard from "../components/DoctorProfileCard";
import FaqSection from "../components/FaqSection";

export default function LoginPage() {
  const { user, token, role, login } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState("login");
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [featuredDoctors, setFeaturedDoctors] = useState([]);

  useEffect(() => {
    let active = true;
    apiRequest("/doctors")
      .then((res) => {
        if (active) setFeaturedDoctors((res.doctors || []).slice(0, 4));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const endpoint = mode === "login" ? "/auth/login" : "/auth/register";
      const payload =
        mode === "login"
          ? { email: formData.email, password: formData.password }
          : {
              name: formData.name,
              email: formData.email,
              phone: formData.phone,
              password: formData.password,
            };

      const data = await apiRequest(endpoint, {
        method: "POST",
        body: payload,
      });

      login(data.user, data.token);

      if (data.user.role === "doctor") {
        navigate("/doctor");
      } else {
        navigate("/book");
      }
    } catch (err) {
      setError(err.message || "Authentication failed. Please check your details.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="container">
      <section className="hero-grid" aria-label="Welcome to MediSlot">
        <div className="hero-showcase">
          <div>
            <span className="page-eyebrow">Multi-speciality Clinic Care</span>
            <h1 className="hero-title">Find the care that&apos;s right for you.</h1>
            <p className="hero-lead">
              Care that fits into your life. Browse trusted clinic specialists,
              choose an in-person or video consultation, and manage your
              appointments in just a few steps.
            </p>
          </div>

          <div className="hero-visual-frame">
            <svg
              viewBox="0 0 560 220"
              width="100%"
              height="auto"
              role="img"
              aria-label="Illustration of a calm modern clinic consultation schedule"
            >
              <rect width="560" height="220" rx="14" fill="#F7FAF9" />
              <rect
                x="24"
                y="24"
                width="245"
                height="172"
                rx="14"
                fill="#FFFFFF"
                stroke="#DFE9E6"
              />
              <circle cx="62" cy="64" r="20" fill="#DCEFEB" />
              <path
                d="M62 54v20M52 64h20"
                stroke="#176B68"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <rect x="96" y="50" width="140" height="12" rx="6" fill="#183B3C" />
              <rect x="96" y="70" width="95" height="9" rx="4.5" fill="#587170" opacity="0.55" />
              <rect x="42" y="106" width="96" height="30" rx="8" fill="#DCEFEB" />
              <text
                x="90"
                y="125"
                textAnchor="middle"
                fontSize="12"
                fontWeight="700"
                fill="#176B68"
              >
                09:30 AM
              </text>
              <rect x="150" y="106" width="96" height="30" rx="8" fill="#F3E6D8" />
              <text
                x="198"
                y="125"
                textAnchor="middle"
                fontSize="12"
                fontWeight="700"
                fill="#6B4E2E"
              >
                Video Visit
              </text>
              <rect x="42" y="150" width="204" height="26" rx="8" fill="#176B68" />
              <text
                x="144"
                y="167"
                textAnchor="middle"
                fontSize="11.5"
                fontWeight="600"
                fill="#FFFFFF"
              >
                Your appointment, just a few steps away
              </text>

              <rect
                x="292"
                y="24"
                width="244"
                height="78"
                rx="14"
                fill="#FFFFFF"
                stroke="#DFE9E6"
              />
              <circle cx="326" cy="63" r="16" fill="#DCEFEB" />
              <rect x="356" y="49" width="150" height="11" rx="5.5" fill="#183B3C" />
              <rect x="356" y="68" width="108" height="8" rx="4" fill="#587170" opacity="0.5" />

              <rect
                x="292"
                y="118"
                width="244"
                height="78"
                rx="14"
                fill="#FFFFFF"
                stroke="#DFE9E6"
              />
              <circle cx="326" cy="157" r="16" fill="#F3E6D8" />
              <rect x="356" y="143" width="142" height="11" rx="5.5" fill="#183B3C" />
              <rect x="356" y="162" width="118" height="8" rx="4" fill="#587170" opacity="0.5" />
            </svg>

            <div className="hero-pillars">
              <div className="hero-pillar">
                <Calendar size={18} color="#176B68" />
                <strong>Clear Slots</strong>
                <span>Morning clinic &amp; video timings</span>
              </div>
              <div className="hero-pillar">
                <Video size={18} color="#176B68" />
                <strong>Video Savings</strong>
                <span>20% lower fee for video visits</span>
              </div>
              <div className="hero-pillar">
                <Clock size={18} color="#176B68" />
                <strong>Live Status</strong>
                <span>Track or cancel anytime</span>
              </div>
            </div>
          </div>
        </div>

        <div className="auth-card">
          {token && user ? (
            <div>
              <span className="page-eyebrow">Active Session</span>
              <h2 style={{ marginBottom: "0.6rem" }}>
                Welcome back, {user.name}
              </h2>
              <p style={{ color: "var(--text-secondary)", marginBottom: "1.5rem" }}>
                You are signed in with the <strong>{role}</strong> role.
                Continue directly to your workspace below.
              </p>
              <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
                {role === "doctor" ? (
                  <Link to="/doctor" className="btn btn-primary">
                    Open Doctor Panel
                  </Link>
                ) : (
                  <>
                    <Link to="/book" className="btn btn-primary">
                      Book Appointment
                    </Link>
                    <Link to="/my-appointments" className="btn btn-secondary">
                      My Appointments
                    </Link>
                  </>
                )}
              </div>
            </div>
          ) : (
            <>
              <div style={{ marginBottom: "1.25rem" }}>
                <h2 style={{ marginBottom: "0.35rem" }}>
                  {mode === "login"
                    ? "Sign in to MediSlot"
                    : "Create your patient account"}
                </h2>
                <p style={{ color: "var(--text-secondary)", margin: 0 }}>
                  {mode === "login"
                    ? "Patients and doctors can sign in with their credentials."
                    : "Register once to book and manage your clinic visits."}
                </p>
              </div>

              <div className="tab-switcher" role="tablist" aria-label="Authentication mode">
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === "login"}
                  className={`tab-btn ${mode === "login" ? "active" : ""}`}
                  onClick={() => {
                    setMode("login");
                    setError("");
                  }}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === "register"}
                  className={`tab-btn ${mode === "register" ? "active" : ""}`}
                  onClick={() => {
                    setMode("register");
                    setError("");
                  }}
                >
                  Register
                </button>
              </div>

              {error && (
                <div className="alert alert-error" role="alert">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit}>
                {mode === "register" && (
                  <>
                    <div className="form-group">
                      <label htmlFor="auth-name" className="form-label">
                        Full Name
                      </label>
                      <input
                        id="auth-name"
                        name="name"
                        type="text"
                        required
                        className="form-control"
                        placeholder="e.g. Aarav Patel"
                        value={formData.name}
                        onChange={handleChange}
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="auth-phone" className="form-label">
                        Phone Number (10 digits)
                      </label>
                      <input
                        id="auth-phone"
                        name="phone"
                        type="tel"
                        required
                        pattern="[0-9]{10}"
                        className="form-control"
                        placeholder="9876543210"
                        value={formData.phone}
                        onChange={handleChange}
                      />
                    </div>
                  </>
                )}

                <div className="form-group">
                  <label htmlFor="auth-email" className="form-label">
                    Email Address
                  </label>
                  <input
                    id="auth-email"
                    name="email"
                    type="email"
                    required
                    className="form-control"
                    placeholder="you@example.com"
                    value={formData.email}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="auth-password" className="form-label">
                    Password
                  </label>
                  <input
                    id="auth-password"
                    name="password"
                    type="password"
                    required
                    minLength={6}
                    className="form-control"
                    placeholder="Minimum 6 characters"
                    value={formData.password}
                    onChange={handleChange}
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ width: "100%", marginTop: "0.4rem" }}
                  disabled={loading}
                >
                  {loading
                    ? "Please wait..."
                    : mode === "login"
                    ? "Sign In"
                    : "Create Patient Account"}
                </button>
              </form>

              <p
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.45rem",
                  fontSize: "0.82rem",
                  color: "var(--text-secondary)",
                  marginTop: "1.25rem",
                  marginBottom: 0,
                }}
              >
                <ShieldCheck size={15} color="#176B68" />
                Protected with JWT authentication and encrypted passwords.
              </p>
            </>
          )}
        </div>
      </section>

      {featuredDoctors.length > 0 && (
        <section
          className="featured-doctors-section"
          aria-labelledby="featured-doctors-heading"
        >
          <div className="page-header" style={{ marginBottom: "1.25rem" }}>
            <div>
              <span className="page-eyebrow">
                <Stethoscope
                  size={13}
                  style={{ verticalAlign: "-2px", marginRight: 5 }}
                />
                Featured Doctors
              </span>
              <h2 id="featured-doctors-heading" style={{ marginBottom: "0.3rem" }}>
                Meet our clinic specialists
              </h2>
              <p className="page-subtitle">
                Experienced physicians across specialities with transparent
                in-person and video consultation fees.
              </p>
            </div>
            {token && role === "patient" && (
              <Link to="/book" className="btn btn-secondary">
                Book with a Specialist
              </Link>
            )}
          </div>

          <div className="featured-doctors-grid">
            {featuredDoctors.map((doc) => (
              <DoctorProfileCard key={doc._id} doctor={doc} />
            ))}
          </div>
        </section>
      )}

      <div style={{ paddingBottom: "3.5rem" }}>
        <FaqSection />
      </div>
    </main>
  );
}
