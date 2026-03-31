// src/App.jsx
import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

import { AuthProvider, useAuth } from './context/AuthContext';

// Públicas
import Login from './pages/Login.jsx';
import RegisterAlumno from './pages/RegisterAlumno.jsx';

// Admin/coach
import Layout from './components/Layout.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Planes from './pages/Planes.jsx';
import Alumnos from './pages/Alumnos.jsx';
import Membresias from './pages/Membresias.jsx';
import Pagos from './pages/Pagos.jsx';
import Rutinas from './pages/Rutinas.jsx';
import Asistencias from './pages/Asistencias.jsx';
import Turnos from './pages/Turnos.jsx';

// Alumno
import LayoutAlumno from './pages/alumno/LayoutAlumno.jsx';
import HomeAlumno from './pages/alumno/HomeAlumno.jsx';
import MiRutina from './pages/alumno/MiRutina.jsx';
import ClasesAlumno from './pages/alumno/ClasesAlumno.jsx';
import AsistenciasAlumno from './pages/alumno/AsistenciasAlumno.jsx';

// Comunes
import ProtectedRoute from './components/ProtectedRoute.jsx';
import NotFound from './pages/NotFound.jsx';

/** Decide a dónde ir cuando visitan "/" */
function HomeRedirect() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={user.rol === 'ALUMNO' ? '/alumno' : '/dashboard'} replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <div className="app">
        <Routes>
          {/* Home decide según rol */}
          <Route path="/" element={<HomeRedirect />} />

          {/* Públicas */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<RegisterAlumno />} />

          {/* Admin/Coach */}
          <Route
            element={
              <ProtectedRoute roles={['ADMIN', 'COACH']}>
                <Layout />
              </ProtectedRoute>
            }
          >
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/planes" element={<Planes />} />
            <Route path="/alumnos" element={<Alumnos />} />
            <Route path="/membresias" element={<Membresias />} />
            <Route path="/pagos" element={<Pagos />} />
            <Route path="/rutinas" element={<Rutinas />} />
            <Route path="/asistencias" element={<Asistencias />} />
            <Route path="/turnos" element={<Turnos />} />
          </Route>

          {/* Alumno */}
          <Route
            path="/alumno"
            element={
              <ProtectedRoute roles={['ALUMNO']}>
                <LayoutAlumno />
              </ProtectedRoute>
            }
          >
            <Route index element={<HomeAlumno />} />
            <Route path="rutina" element={<MiRutina />} />
            <Route path="clases" element={<ClasesAlumno />} />
            <Route path="asistencias" element={<AsistenciasAlumno />} />
          </Route>

          {/* 404 */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>
    </AuthProvider>
  );
}
