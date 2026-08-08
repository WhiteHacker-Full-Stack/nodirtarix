import { Navigate, useLocation } from "react-router-dom";

import { authStorage } from "../api/client";

export function ProtectedRoute({ children }) {
  const location = useLocation();

  if (!authStorage.access) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return children;
}

