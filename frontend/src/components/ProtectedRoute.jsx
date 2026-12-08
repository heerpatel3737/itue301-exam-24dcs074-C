import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children, allowedRoles }) {
  const { token, role } = useAuth();

  if (!token) {
    return <Navigate to="/" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    if (allowedRoles.includes("doctor") && role !== "doctor") {
      return <Navigate to="/my-appointments" replace />;
    }
    if (role === "doctor") {
      return <Navigate to="/doctor" replace />;
    }
    return <Navigate to="/my-appointments" replace />;
  }

  return children;
}
