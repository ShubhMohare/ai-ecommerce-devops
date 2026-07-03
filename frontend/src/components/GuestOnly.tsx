import React from "react";
import { Navigate } from "react-router-dom";
import useAuth from "../contexts/useAuth";

const GuestOnly: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isRestoring, isAuthenticated } = useAuth();

  if (isRestoring) return <div>Loading...</div>;

  if (isAuthenticated) return <Navigate to="/" replace />;

  return <>{children}</>;
};

export default GuestOnly;
