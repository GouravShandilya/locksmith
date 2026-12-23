import { Navigate, Outlet, useLocation } from "react-router-dom";
import type { Role } from "@/types/domain";
import { homeFor, useAuth } from "@/stores/auth";

export function RequireRole({ role }: { role: Role }) {
  const user = useAuth((s) => s.user);
  const location = useLocation();

  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (user.role !== role) return <Navigate to={homeFor(user.role)} replace />;
  return <Outlet />;
}

// keeps signed in people away from the login screen
export function GuestOnly() {
  const user = useAuth((s) => s.user);
  if (user) return <Navigate to={homeFor(user.role)} replace />;
  return <Outlet />;
}
