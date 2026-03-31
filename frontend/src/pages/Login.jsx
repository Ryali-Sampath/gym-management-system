// src/pages/Login.jsx
import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../api/client';

export default function Login() {
  const nav = useNavigate();
  const loc = useLocation();
  const { login } = useAuth();

  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const s = {
    page: {
      minHeight: '100vh',
      display: 'grid',
      placeItems: 'center',
      background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 30%, #f0fdf4 100%)',
      padding: 20,
    },
    glass: {
      width: '100%',
      maxWidth: 440,
      background: 'rgba(255,255,255,0.75)',
      backdropFilter: 'blur(14px)',
      WebkitBackdropFilter: 'blur(14px)',
      borderRadius: 20,
      boxShadow: '0 10px 25px rgba(22,163,74,.15)',
      overflow: 'hidden',
      border: '1px solid rgba(22,163,74,0.15)',
      animation: 'fadeIn 0.5s ease-in',
    },
    header: {
      padding: '18px 22px',
      borderBottom: '1px solid rgba(0,0,0,.08)',
      fontWeight: 700,
      fontSize: 20,
      color: '#065f46',
      background: 'rgba(255,255,255,0.4)',
      display: 'flex',
      alignItems: 'center',
      gap: 8,
    },
    body: { padding: 22 },
    btnGreen: {
      background: '#16a34a',
      border: 'none',
      color: '#fff',
      fontWeight: 700,
      borderRadius: 10,
      padding: '10px 18px',
      boxShadow: '0 2px 6px rgba(22,163,74,.25)',
      transition: 'all 0.2s ease',
    },
    passRow: { position: 'relative' },
    togglePass: {
      position: 'absolute',
      right: 10,
      top: '50%',
      transform: 'translateY(-50%)',
      background: 'transparent',
      border: 'none',
      fontWeight: 700,
      color: '#065f46',
      cursor: 'pointer'
    }
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) return alert('Completá tus datos');

    try {
      setLoading(true);

      // 1️⃣ Login con AuthContext (guarda token + usuario)
      const u = await login(form.email.trim(), form.password);

      // 2️⃣ Refuerza el token por si api.client necesita setToken manualmente
      if (api.setToken) {
        const t = localStorage.getItem('token');
        if (t) api.setToken(t);
      }

      // 3️⃣ Redirección: ruta previa o según rol
      const from = loc.state?.from?.pathname;
      if (from) return nav(from, { replace: true });

      nav(u?.rol === 'ALUMNO' ? '/alumno' : '/dashboard', { replace: true });
    } catch (err) {
      const msg =
        err?.response?.data?.error ||
        err?.message ||
        'Error al iniciar sesión';
      alert(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={s.page}>
      <div style={s.glass}>
        <div style={s.header}>🏋️‍♂️ Iniciar sesión</div>

        <form style={s.body} onSubmit={onSubmit}>
          <label className="form-label fw-bold">Email</label>
          <input
            type="email"
            className="form-control mb-3"
            placeholder="nombre@dominio.com"
            value={form.email}
            autoComplete="email"
            disabled={loading}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />

          <label className="form-label fw-bold">Contraseña</label>
          <div style={s.passRow} className="mb-3">
            <input
              type={showPass ? 'text' : 'password'}
              className="form-control"
              placeholder="Tu contraseña"
              value={form.password}
              autoComplete="current-password"
              disabled={loading}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              onKeyDown={(e) => { if (e.key === 'Enter') onSubmit(e); }}
            />
            <button
              type="button"
              style={s.togglePass}
              onClick={() => setShowPass(v => !v)}
              aria-label="Mostrar u ocultar contraseña"
            >
              {showPass ? '🙈' : '👁️'}
            </button>
          </div>

          <div className="d-flex gap-2 mt-3">
            <button className="btn" disabled={loading} style={s.btnGreen}>
              {loading ? 'Ingresando...' : 'Ingresar'}
            </button>
            <Link to="/register" className="btn btn-outline-success fw-bold">
              Crear cuenta
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
