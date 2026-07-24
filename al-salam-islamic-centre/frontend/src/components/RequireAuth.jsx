import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useApp } from "@/context/AppContext";

/** Redirect to login when there is no valid student session. */
export default function RequireAuth({ children }) {
  const { token, user } = useApp();
  const location = useLocation();

  if (!token || !user?.isAuthed) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return children;
}
