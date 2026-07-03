import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import useAuth from "../contexts/useAuth";

const RequireAdmin: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { isRestoring, isAuthenticated, user } = useAuth();
  const location = useLocation();

  if (isRestoring) return <div>Loading...</div>;

  const isAdmin = Boolean(
    user &&
    ((typeof (user as Record<string, unknown>)["role"] === "string" &&
      (user as Record<string, unknown>)["role"] === "admin") ||
      Boolean((user as Record<string, unknown>)["isAdmin"]))
  );

  if (!isAuthenticated || !isAdmin) {
    return <Navigate to="/" state={{ from: location }} replace />;
  }

  return <>{children}</>;
};

export default RequireAdmin;
