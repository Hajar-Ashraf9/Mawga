import { useSelector } from "react-redux";
import { Navigate, Outlet, useLocation } from "react-router-dom";

export default function ProtectedRoute() {
  const isAdmin = useSelector((state) => state.auth.isAdmin);
  const status = useSelector((state) => state.auth.status);
  const location = useLocation();

  if (status === "checking") {
    return null;
  }

  if (status !== "authenticated" || !isAdmin) {
    return <Navigate to="/AdminLogin" replace state={{ from: location }} />;
  }

  return <Outlet />;
}
