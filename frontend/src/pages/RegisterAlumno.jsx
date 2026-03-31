// src/pages/RegisterAlumno.jsx
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client';

function toISO(val) {
  if (!val) return '';
  const s = String(val).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  if (s.includes('T')) return s.slice(0, 10);
  const m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (m) {
    const d = String(m[1]).padStart(2, '0');
    const mo = String(m[2]).padStart(2, '0');
    const y = m[3];
    return `${y}-${mo}-${d}`;
  }
  return s;
}

export default function RegisterAlumno() {
  const nav = useNavigate();
  const [form, setForm] = useState({
    nombre: '',
    email: '',
    telefono: '',
    fecha_nacimiento: '',
    notas: '',
    password: '',
    password2: '',
  });
  const [ok, setOk] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPass1, setShowPass1] = useState(false);
  const [showPass2, setShowPass2] = useState(false);

  const s = {
    page: {
      minHeight: '100vh',
      display: 'grid',
      placeItems: 'center',
      background: 'linear-gradient(135deg, #dcfce7 0%, #f0fdf4 40%, #dcfce7 100%)',
      padding: 20,
    },
    glass: {
      width: '100%',
      maxWidth: 960,
      background: 'rgba(255,255,255,0.75)',
      backdropFilter: 'blur(14px)',
      WebkitBackdropFilter: 'blur(14px)',
      borderRadius: 20,
      boxShadow: '0 10px 25px rgba(22,163,74,.18)',
      border: '1px solid rgba(22,163,74,0.15)',
      overflow: 'hidden',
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
      cursor: 'pointer',
      padding: 0,
    },
  };

  const validate = () => {
    if (!form.nombre.trim()) return 'El nombre es obligatorio';
    if (!/\S+@\S+\.\S+/.test(form.email)) return 'Email inválido';
    if ((form.password || '').length < 6) return 'Contraseña demasiado corta';
    if (form.password !== form.password2) return 'Las contraseñas no coinciden';
    return '';
  };

  // Intenta endpoint /auth/register-alumno y si no existe, usa /auth/register
  const tryRegister = async (payload) => {
    try {
      return await api.post('/auth/register-alumno', payload);
    } catch {
      // Backend: registerAlumno mapeado como /auth/register
      return await api.post('/auth/register', { ...payload, rol: 'ALUMNO' });
    }
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const msg = validate();
    if (msg) return alert(msg);

    const payload = {
      nombre: form.nombre.trim(),
      email: form.email.trim(),
      telefono: form.telefono.trim() || null,
      fecha_nacimiento: toISO(form.fecha_nacimiento),
      notas: form.notas || '',
      password: form.password,
    };

    try {
      setLoading(true);
      setOk('');
      await tryRegister(payload);
      setOk('¡Registro exitoso! Ya podés iniciar sesión.');
      setForm({
        nombre: '',
        email: '',
        telefono: '',
        fecha_nacimiento: '',
        notas: '',
        password: '',
        password2: '',
      });
      // opcional: redirigir al login automáticamente
      // setTimeout(() => nav('/login'), 1200);
    } catch (e2) {
      alert(e2?.response?.data?.error || e2.message || 'Error al registrar');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={s.page}>
      <div style={s.glass}>
        <div style={s.header}>🧑‍🎓 Crear cuenta de alumno</div>

        <form style={s.body} onSubmit={onSubmit}>
          <div className="row g-3">
            <div className="col-md-4">
              <label className="form-label fw-bold">Nombre</label>
              <input
                className="form-control"
                placeholder="Ej: Juan Pérez"
                value={form.nombre}
                disabled={loading}
                onChange={(e) => setForm({ ...form, nombre: e.target.value })}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label fw-bold">Email</label>
              <input
                type="email"
                className="form-control"
                placeholder="nombre@dominio.com"
                value={form.email}
                disabled={loading}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label fw-bold">Teléfono</label>
              <input
                className="form-control"
                placeholder="Ej: 5491122334455"
                value={form.telefono}
                disabled={loading}
                onChange={(e) => setForm({ ...form, telefono: e.target.value })}
              />
            </div>

            <div className="col-md-3">
              <label className="form-label fw-bold">Nacimiento</label>
              <input
                type="date"
                className="form-control"
                value={form.fecha_nacimiento}
                disabled={loading}
                onChange={(e) =>
                  setForm({ ...form, fecha_nacimiento: e.target.value })
                }
              />
            </div>
            <div className="col-md-9">
              <label className="form-label fw-bold">Notas</label>
              <textarea
                className="form-control"
                rows={3}
                placeholder="Observaciones, objetivos, lesiones, etc."
                value={form.notas}
                disabled={loading}
                onChange={(e) => setForm({ ...form, notas: e.target.value })}
              />
            </div>

            <div className="col-md-3">
              <label className="form-label fw-bold">Contraseña</label>
              <div style={s.passRow}>
                <input
                  type={showPass1 ? 'text' : 'password'}
                  className="form-control"
                  value={form.password}
                  autoComplete="new-password"
                  disabled={loading}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                />
                <button
                  type="button"
                  style={s.togglePass}
                  onClick={() => setShowPass1(v => !v)}
                  aria-label="Mostrar u ocultar contraseña"
                >
                  {showPass1 ? '🙈' : '👁️'}
                </button>
              </div>
            </div>

            <div className="col-md-3">
              <label className="form-label fw-bold">Repetir contraseña</label>
              <div style={s.passRow}>
                <input
                  type={showPass2 ? 'text' : 'password'}
                  className="form-control"
                  value={form.password2}
                  autoComplete="new-password"
                  disabled={loading}
                  onChange={(e) => setForm({ ...form, password2: e.target.value })}
                />
                <button
                  type="button"
                  style={s.togglePass}
                  onClick={() => setShowPass2(v => !v)}
                  aria-label="Mostrar u ocultar contraseña"
                >
                  {showPass2 ? '🙈' : '👁️'}
                </button>
              </div>
            </div>
          </div>

          <div className="d-flex gap-2 mt-3 align-items-center">
            <button disabled={loading} style={s.btnGreen}>
              {loading ? 'Registrando…' : 'Registrarme'}
            </button>
            <Link to="/login" className="btn btn-outline-success fw-bold">
              Ya tengo cuenta
            </Link>
            {ok && <div className="ms-auto text-success fw-bold">{ok}</div>}
          </div>
        </form>
      </div>
    </div>
  );
}
