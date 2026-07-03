import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../contexts/authContext";

const RequireAuth: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isRestoring, isAuthenticated } = useAuth();
  const location = useLocation();

  if (isRestoring) return <div>Loading...</div>;

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
};

export default RequireAuth;
