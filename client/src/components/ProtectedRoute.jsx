import React, { useContext } from "react";
import { Navigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

/**
 * Usage:
 * <ProtectedRoute roles={['ADMIN','OWNER']}>
 *   <AdminPage />
 * </ProtectedRoute>
 */
export default function ProtectedRoute({ children, roles = [] }) {
  const { user, token } = useContext(AuthContext);

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  if (roles.length > 0 && !roles.includes(user.role)) {
    // unauthorized for this role
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
}
