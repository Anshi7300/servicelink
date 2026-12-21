import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

// <ProtectedRoute roles={["ADMIN"]}> ... </ProtectedRoute>
export default function ProtectedRoute({ roles, children }) {
  const { user, loading } = useAuth();
  if (loading) return <p className="p-10 text-center">Loading...</p>;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/dashboard" replace />;
  return children;
}
