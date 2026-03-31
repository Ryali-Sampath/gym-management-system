// src/pages/Membresias.jsx
import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client';

export default function Membresias() {
  const navigate = useNavigate();

  // ------ data ------
  const [items, setItems] = useState([]);
  const [alumnos, setAlumnos] = useState([]);
  const [planes, setPlanes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');

  // ------ filtros ------
  const [q, setQ] = useState('');
  const [estadoFilter, setEstadoFilter] = useState(''); // '', ACTIVA, PAUSADA, VENCIDA

  // ------ form ------
  const emptyForm = { alumno_id: '', plan_id: '', fecha_inicio: '', fecha_fin: '' };
  const [form, setForm] = useState(emptyForm);

  // ------ utils fechas ------
  const toISO = (d) => {
    if (!d) return '';
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };
  const addDays = (date, days) => {
    const d = new Date(date.getTime());
    d.setDate(d.getDate() + days);
    return d;
  };

  // ------ helpers auth ------
  const isAuthError = (msg = '') => {
    const t = String(msg).toLowerCase();
    return (
      t.includes('token') ||
      t.includes('no autorizado') ||
      t.includes('unauthorized') ||
      t.includes('requiere rol admin') ||
      t.includes('401') ||
      t.includes('403')
    );
  };
  const handleAuthError = (msg) => {
    alert(msg || 'Sesión expirada o sin permisos. Iniciá sesión nuevamente.');
    navigate('/login', { replace: true });
  };

  // Normaliza alumno
  const normalizeAlumno = (a) => {
    if (!a) return null;
    if (a.Usuario && a.Usuario.nombre) return a;
    return { ...a, Usuario: { nombre: a.nombre || '(sin nombre)', email: a.email || '' } };
  };

  // Normaliza membresía
  const normalizeMembresia = (m) => {
    if (!m) return m;
    const alumno = normalizeAlumno(m.alumno || m.Alumno);
    const plan   = m.plan || m.Plan || null;
    return {
      ...m,
      Alumno: alumno || undefined,
      Plan: plan || undefined,
      fecha_inicio: m.inicio || m.fecha_inicio || null,
      fecha_fin: m.fin || m.fecha_fin || null,
    };
  };

  // ------ effects ------
  const loadAll = async () => {
    try {
      setLoading(true);
      const [M, A, P] = await Promise.all([
        api.get('/membresias'),
        api.get('/alumnos'),
        api.get('/planes'),
      ]);

      const mem = (Array.isArray(M) ? M : []).map(normalizeMembresia);
      setItems(mem);

      const alumnosNorm = (Array.isArray(A) ? A : []).map(normalizeAlumno);
      setAlumnos(alumnosNorm);

      setPlanes(Array.isArray(P) ? P : []);
      setErr('');
    } catch (e) {
      if (isAuthError(e.message)) return handleAuthError(e.message);
      setErr(e.message || 'Error al cargar membresías');
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { loadAll(); }, []);

  // Prefijar inicio hoy si está vacío
  useEffect(() => {
    if (!form.fecha_inicio) {
      const hoy = new Date();
      setForm((f) => ({ ...f, fecha_inicio: toISO(hoy) }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Autocalcular fin según plan
  useEffect(() => {
    const plan = planes.find(p => String(p.id) === String(form.plan_id));
    if (plan && form.fecha_inicio && Number(plan.duracion_dias) > 0) {
      const ini = new Date(form.fecha_inicio + 'T00:00:00');
      const fin = addDays(ini, Number(plan.duracion_dias) - 1);
      setForm((f) => ({ ...f, fecha_fin: toISO(fin) }));
    }
  }, [form.plan_id, form.fecha_inicio, planes]);

  // ------ derived ------
  const filtered = useMemo(() => {
    const t = (q || '').toLowerCase();
    return items.filter(m => {
      if (estadoFilter && (m.estado || '').toUpperCase() !== estadoFilter) return false;
      const alumno = (m?.Alumno?.Usuario?.nombre || '').toLowerCase();
      const plan = (m?.Plan?.nombre || '').toLowerCase();
      return alumno.includes(t) || plan.includes(t);
    });
  }, [items, q, estadoFilter]);

  const counts = useMemo(() => ({
    total: items.length,
    activas: items.filter(i => i.estado === 'ACTIVA').length,
    pausadas: items.filter(i => i.estado === 'PAUSADA').length,
    vencidas: items.filter(i => i.estado === 'VENCIDA').length,
  }), [items]);

  // ------ handlers ------
  const onSave = async (e) => {
    e.preventDefault();
    try {
      if (!form.alumno_id) return alert('Elegí un alumno');
      if (!form.plan_id) return alert('Elegí un plan');
      if (!form.fecha_inicio) return alert('Fecha de inicio requerida');

      await api.post('/membresias', {
        alumno_id:    form.alumno_id,
        plan_id:      form.plan_id,
        fecha_inicio: form.fecha_inicio,
        fecha_fin:    form.fecha_fin || null,
      });

      setForm({ ...emptyForm, fecha_inicio: toISO(new Date()) });
      await loadAll();
    } catch (e) {
      if (isAuthError(e.message)) return handleAuthError(e.message);
      alert(e.message || 'No se pudo crear la membresía');
    }
  };

  const toggleEstado = async (m) => {
    const next = (m.estado || '') === 'ACTIVA' ? 'PAUSADA' : 'ACTIVA';
    try {
      await api.put(`/membresias/${m.id}`, { estado: next });
      loadAll();
    } catch (e) {
      if (isAuthError(e.message)) return handleAuthError(e.message);
      alert(e.message || 'No se pudo cambiar el estado');
    }
  };

  const onDelete = async (m) => {
    if (!confirm('¿Eliminar membresía?')) return;
    try {
      await api.del(`/membresias/${m.id}`);
      loadAll();
    } catch (e) {
      if (isAuthError(e.message)) return handleAuthError(e.message);
      alert(e.message || 'No se pudo eliminar');
    }
  };

  // ------ estilos (scroll interno + sticky head + más alto) ------
  const s = {
    listCard: {
      // La card ocupa casi toda la altura útil
      minHeight: 'calc(100vh - 220px)',
      display: 'flex',
      flexDirection: 'column',
      borderRadius: 16,
      overflow: 'hidden',
    },
    // caja que scrollea SOLO el cuerpo de la tabla para que el header quede fijo
    scrollBox: {
      flex: 1,
      overflowY: 'auto',
      overflowX: 'hidden',
    },
    stickyHead: {
      position: 'sticky',
      top: 0,
      zIndex: 2,
      background: 'var(--card, #ffffff)',
      boxShadow: '0 1px 0 rgba(0,0,0,0.06)',
    },
    pill: (bg, br, col) => ({
      background: bg, border: `1px solid ${br}`, color: col,
      padding: '2px 10px', borderRadius: 999, fontSize: 12, fontWeight: 700
    }),
    statePill: (estado) => {
      if (estado === 'ACTIVA')   return s.pill('rgba(34,197,94,.12)','rgba(34,197,94,.45)','#22c55e');
      if (estado === 'PAUSADA')  return s.pill('rgba(245,158,11,.12)','rgba(245,158,11,.45)','#f59e0b');
      if (estado === 'VENCIDA')  return s.pill('rgba(244,63,94,.10)','rgba(244,63,94,.45)','#f43f5e');
      return s.pill('rgba(148,163,184,.12)','rgba(148,163,184,.45)','#94a3b8');
    },
  };

  return (
    <div className="container-fluid" style={{ padding: '6px 10px 14px' }}>
      {/* ===== Formulario ===== */}
      <div className="card" style={{ marginBottom: 12, borderRadius:16, overflow:'hidden' }}>
        <div className="card-header" style={{ display:'flex', alignItems:'center', gap:8 }}>
          <span style={{ fontSize:18 }}>🪪</span>
          <strong>Crear membresía</strong>
          <span className="badge-soft">Alta rápida</span>
        </div>

        <form className="card-body" onSubmit={onSave}>
          <div className="row g-3">
            <div className="col-12 col-lg-4">
              <label className="form-label fw-bold">Alumno</label>
              <select
                className="form-select"
                value={form.alumno_id}
                onChange={(e) => setForm({ ...form, alumno_id: e.target.value })}
              >
                <option value="">-- Elegir --</option>
                {alumnos.map(a => (
                  <option key={a.id} value={a.id}>
                    {a?.Usuario?.nombre || a?.nombre || '(sin nombre)'}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-12 col-lg-4">
              <label className="form-label fw-bold">Plan</label>
              <select
                className="form-select"
                value={form.plan_id}
                onChange={(e) => setForm({ ...form, plan_id: e.target.value })}
              >
                <option value="">-- Elegir --</option>
                {planes.map(p => (
                  <option key={p.id} value={p.id}>
                    {p.nombre} {p.duracion_dias ? `(${p.duracion_dias} días)` : ''}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-6 col-lg-2">
              <label className="form-label fw-bold">Inicio</label>
              <input
                type="date"
                className="form-control"
                value={form.fecha_inicio || ''}
                onChange={(e) => setForm({ ...form, fecha_inicio: e.target.value })}
              />
            </div>

            <div className="col-6 col-lg-2">
              <label className="form-label fw-bold">Fin (opcional)</label>
              <input
                type="date"
                className="form-control"
                value={form.fecha_fin || ''}
                onChange={(e) => setForm({ ...form, fecha_fin: e.target.value })}
              />
            </div>
          </div>

          <div className="d-flex gap-2 mt-3">
            <button className="btn btn-success">Crear</button>
            <div className="small-muted">
              * Si el plan tiene duración, calculo automático de <em>Fin</em>.
            </div>
          </div>
        </form>
      </div>

      {/* ===== Listado con filtros + scroll interno ===== */}
      <div className="card" style={s.listCard}>
        <div className="card-header" style={{ display:'flex', alignItems:'center', gap:8 }}>
          <span style={{ fontSize:18 }}>📚</span>
          <div className="d-flex align-items-center justify-content-between w-100">
            <div style={{ fontWeight: 800 }}>Membresías</div>
            <div className="d-flex align-items-center gap-2">
              <span style={s.pill('rgba(16,185,129,.10)','rgba(16,185,129,.35)','#0f766e')}>Total: {counts.total}</span>
              <span style={s.pill('rgba(34,197,94,.12)','rgba(34,197,94,.45)','#16a34a')}>Activas: {counts.activas}</span>
              <span style={s.pill('rgba(245,158,11,.12)','rgba(245,158,11,.45)','#b45309')}>Pausadas: {counts.pausadas}</span>
              <span style={s.pill('rgba(244,63,94,.10)','rgba(244,63,94,.45)','#be123c')}>Vencidas: {counts.vencidas}</span>

              <select
                className="form-select"
                value={estadoFilter}
                onChange={(e) => setEstadoFilter(e.target.value)}
                style={{ width: 160 }}
                title="Filtrar por estado"
              >
                <option value="">Todos</option>
                <option value="ACTIVA">Activas</option>
                <option value="PAUSADA">Pausadas</option>
                <option value="VENCIDA">Vencidas</option>
              </select>

              <input
                className="form-control"
                placeholder="Buscar por alumno o plan…"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                style={{ width: 300 }}
              />
              <span className="badge-soft">
                {filtered.length} registro{filtered.length !== 1 ? 's' : ''}
              </span>
            </div>
          </div>
        </div>

        {/* Caja que scrollea (con thead sticky) */}
        <div style={s.scrollBox}>
          <div className="table-responsive" style={{ overflowX: 'hidden', margin: 0 }}>
            <table className="table mb-0">
              <thead style={s.stickyHead}>
                <tr>
                  <th>Alumno</th>
                  <th>Plan</th>
                  <th>Inicio</th>
                  <th>Fin</th>
                  <th>Estado</th>
                  <th style={{ width: 200 }}></th>
                </tr>
              </thead>
              <tbody>
                {err && (
                  <tr><td colSpan={6} className="text-danger">{err}</td></tr>
                )}

                {!loading && filtered.length === 0 && !err && (
                  <tr><td colSpan={6} className="small-muted">Sin datos</td></tr>
                )}

                {filtered.map((m) => (
                  <tr key={m.id}>
                    <td>{m?.Alumno?.Usuario?.nombre || '—'}</td>
                    <td>{m?.Plan?.nombre || '—'}</td>
                    <td>{m?.fecha_inicio ? new Date(m.fecha_inicio).toLocaleDateString() : '—'}</td>
                    <td>{m?.fecha_fin ? new Date(m.fecha_fin).toLocaleDateString() : '—'}</td>
                    <td><span style={s.statePill(m.estado || '—')}>{m.estado || '—'}</span></td>
                    <td>
                      <div className="d-flex gap-2">
                        <button
                          className="btn btn-outline-success"
                          onClick={() => toggleEstado(m)}
                          title={m.estado === 'ACTIVA' ? 'Pausar' : 'Activar'}
                        >
                          {m.estado === 'ACTIVA' ? 'Pausar' : 'Activar'}
                        </button>
                        <button
                          className="btn"
                          style={{ background: '#ef4444', borderColor: '#b91c1c', color: '#fff' }}
                          onClick={() => onDelete(m)}
                        >
                          Borrar
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {loading && (
                  <tr><td colSpan={6} className="small-muted">Cargando…</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
