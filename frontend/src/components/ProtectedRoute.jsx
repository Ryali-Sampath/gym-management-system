// src/components/ProtectedRoute.jsx
import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ roles, children }) {
  const { user, token, ready } = useAuth();
  const loc = useLocation();

  if (!ready) return null;

  if (!token || !user) {
    return <Navigate to="/login" state={{ from: loc }} replace />;
  }

  if (Array.isArray(roles) && roles.length && !roles.includes(user.rol)) {
    const dest = user.rol === 'ALUMNO' ? '/alumno' : '/dashboard';
    return <Navigate to={dest} replace />;
  }

  return children;
}
