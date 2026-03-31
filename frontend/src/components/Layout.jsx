// src/components/Layout.jsx
import React from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Layout() {
  const nav = useNavigate();
  const { user, logout } = useAuth();

  const out = () => { logout(); nav('/login'); };

  const linkClass = ({ isActive }) => isActive ? 'active' : '';

  return (
    <div className="app layout">
      <aside className="sidebar">
        {/* Brand con emoji en lugar del GA verde */}
        <div className="brand" style={{ alignItems: 'center' }}>
          <div
            className="logo"
            style={{
              width: 44, height: 44, borderRadius: 14, display: 'grid', placeItems: 'center',
              background: 'linear-gradient(135deg, rgba(16,185,129,.2), rgba(16,185,129,.08))',
              border: '1px solid rgba(16,185,129,.25)', fontSize: 22
            }}
            title="Gimnasio App"
          >
            🏋️‍♂️
          </div>
          <div className="name">
            Gimnasio App
            <div className="small-muted" style={{ fontWeight: 600, marginTop: 2 }}>Panel admin</div>
          </div>
        </div>

        <nav>
          <NavLink to="/dashboard"  className={linkClass}>Dashboard</NavLink>
          <NavLink to="/alumnos"    className={linkClass}>Alumnos</NavLink>
          <NavLink to="/planes"     className={linkClass}>Planes</NavLink>
          <NavLink to="/membresias" className={linkClass}>Membresías</NavLink>
          <NavLink to="/pagos"      className={linkClass}>Pagos</NavLink>
          <NavLink to="/rutinas"    className={linkClass}>Rutinas</NavLink>
          <NavLink to="/asistencias" className={linkClass}>Asistencias</NavLink>
          <NavLink to="/turnos"     className={linkClass}>Turnos</NavLink>
        </nav>

        <div className="userbox">
          <div className="small-muted" style={{ marginBottom: 6 }}>Sesión</div>
          <div style={{ fontWeight: 700 }}>
            {user?.nombre || 'Admin'}{' '}
            <span className="small-muted" style={{ fontWeight: 500 }}>
              ({user?.rol || 'ADMIN'})
            </span>
          </div>
          <button className="btn" style={{ marginTop: 10, width: '100%' }} onClick={out}>
            Salir
          </button>
        </div>
      </aside>

      <main className="main">
        <Outlet />
      </main>
    </div>
  );
}
