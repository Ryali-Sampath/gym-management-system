// src/pages/alumno/LayoutAlumno.jsx
import React, { useEffect, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { api } from '../../api/client';

export default function LayoutAlumno() {
  const nav = useNavigate();
  const [me, setMe] = useState(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const rs = await api.get('/me');
        setMe(rs || null);
      } catch {
        nav('/login');
      }
    })();
  }, [nav]);

  const userName =
    me?.user?.nombre || me?.Usuario?.nombre || me?.Alumno?.Usuario?.nombre || me?.nombre || 'Alumno';

  const s = {
    page: { minHeight: '100vh', display: 'grid', gridTemplateColumns: '260px 1fr' },
    aside: {
      background: 'rgba(255,255,255,0.65)',
      backdropFilter: 'blur(10px)',
      WebkitBackdropFilter: 'blur(10px)',
      borderRight: '1px solid rgba(0,0,0,.06)',
      padding: 12,
      position: 'sticky',
      top: 0,
      height: '100vh',
    },
    brand: { display: 'flex', alignItems: 'center', gap: 10, fontWeight: 800, fontSize: 18, marginBottom: 12 },
    link: ({ isActive }) => ({
      display: 'block',
      padding: '10px 12px',
      borderRadius: 12,
      marginBottom: 6,
      fontWeight: 600,
      color: isActive ? '#065f46' : '#0b1220',
      background: isActive ? 'rgba(16,185,129,.15)' : 'transparent',
      border: isActive ? '1px solid rgba(16,185,129,.35)' : '1px solid transparent',
      textDecoration: 'none',
    }),
    main: { background: 'linear-gradient(180deg, #f6f8fb, #eef2f7)', minHeight: '100vh' },
    topbar: {
      height: 56,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 12px',
      borderBottom: '1px solid rgba(0,0,0,.06)',
      background: 'rgba(255,255,255,0.7)',
      backdropFilter: 'blur(8px)',
    },
    content: { padding: '12px 12px 18px' },
    drawer: {
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,.2)',
      display: open ? 'block' : 'none', zIndex: 40
    },
    drawerAside: {
      width: 280, height: '100%', background: 'rgba(255,255,255,.82)',
      backdropFilter: 'blur(10px)', padding: 12
    },
  };

  const doLogout = () => {
    api.setToken('');
    nav('/login');
  };

  return (
    <>
      {/* Mobile */}
      <div className="d-md-none" style={{ minHeight: '100vh', background: '#f6f8fb' }}>
        <div style={s.topbar}>
          <button className="btn btn-outline" onClick={() => setOpen(true)}>☰</button>
          <strong>Gimnasio App</strong>
          <div className="small-muted">Hola, {userName.split(' ')[0]}</div>
        </div>
        <div style={s.content}><Outlet context={{ me }} /></div>

        <div style={s.drawer} onClick={() => setOpen(false)}>
          <div style={s.drawerAside} onClick={e=>e.stopPropagation()}>
            <div style={s.brand}>🏋️‍♂️ <span>Gimnasio App</span></div>
            <nav>
              <NavLink to="/alumno" style={s.link} end>Inicio</NavLink>
              <NavLink to="/alumno/rutina" style={s.link}>Mi rutina</NavLink>
              <NavLink to="/alumno/clases" style={s.link}>Clases</NavLink>
              <NavLink to="/alumno/asistencias" style={s.link}>Asistencias</NavLink>
            </nav>
            <hr/>
            <div className="small-muted">Sesión de {userName}</div>
            <button className="btn danger" onClick={doLogout}>Salir</button>
          </div>
        </div>
      </div>

      {/* Desktop */}
      <div className="d-none d-md-grid" style={s.page}>
        <aside style={s.aside}>
          <div style={s.brand}>🏋️‍♂️ <span>Gimnasio App</span></div>
          <nav>
            <NavLink to="/alumno" style={s.link} end>Inicio</NavLink>
            <NavLink to="/alumno/rutina" style={s.link}>Mi rutina</NavLink>
            <NavLink to="/alumno/clases" style={s.link}>Clases</NavLink>
            <NavLink to="/alumno/asistencias" style={s.link}>Asistencias</NavLink>
          </nav>
          <hr/>
          <div className="small-muted" style={{marginBottom:8}}>
            Sesión de <strong>{userName}</strong>
          </div>
          <button className="btn danger" onClick={doLogout}>Salir</button>
        </aside>

        <main style={s.main}>
          <div style={s.topbar}>
            <div><strong>Bienvenido, {userName.split(' ')[0]}</strong></div>
            <div className="small-muted">Vista de alumno</div>
          </div>
          <div style={s.content}>
            <Outlet context={{ me }} />
          </div>
        </main>
      </div>
    </>
  );
}
