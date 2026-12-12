import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";

export function ProtectedRoute() {
  const { mode, loading, userId } = useAuth();
  if (loading) return <p role="status" className="p-8 text-body-md text-on-surface-variant">Loading…</p>;
  if (mode === "cloud" && !userId) return <Navigate to="/login" replace />;
  return <Outlet />;
}
