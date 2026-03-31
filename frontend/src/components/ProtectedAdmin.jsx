// frontend/src/components/ProtectedAdmin.jsx
import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedAdmin({ children }) {
  const { user, loading } = useAuth();
  if (loading) return null; // o spinner
  if (!user) return <Navigate to="/login" replace />;
  if (user.rol !== 'ADMIN') return <Navigate to="/alumno" replace />;
  return children;
}
