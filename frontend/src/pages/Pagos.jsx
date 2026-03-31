import React, { useEffect, useMemo, useState } from 'react';
import { api } from '../api/client';

export default function Pagos() {
  // ---- Estados ----
  const [items, setItems] = useState([]);
  const [alumnos, setAlumnos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');

  const [q, setQ] = useState('');
  const [metodoFilter, setMetodoFilter] = useState('');

  // ---- Formulario ----
  const emptyForm = {
    alumno_id: '',
    monto: '',
    metodo: 'EFECTIVO',
    fecha: '',
    concepto: '',
  };
  const [form, setForm] = useState(emptyForm);

  // ---- Cargar datos ----
  const loadAll = async () => {
    try {
      setLoading(true);
      const [P, A] = await Promise.all([ api.get('/pagos'), api.get('/alumnos') ]);
      setItems(Array.isArray(P) ? P : []);
      setAlumnos(Array.isArray(A) ? A : []);
      setErr('');
    } catch (e) {
      setErr(e.message || 'Error al cargar pagos');
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { loadAll(); }, []);

  // ---- Guardar ----
  const onSave = async (e) => {
    e.preventDefault();
    try {
      if (!form.alumno_id) return alert('Seleccioná un alumno');
      if (!form.monto || form.monto <= 0) return alert('Monto inválido');
      if (!form.metodo) return alert('Método requerido');
      if (!form.fecha) return alert('Fecha requerida');

      await api.post('/pagos', form);
      setForm(emptyForm);
      await loadAll();
    } catch (e) {
      alert(e.message || 'No se pudo registrar el pago');
    }
  };

  const onDelete = async (p) => {
    if (!confirm(`¿Eliminar pago de ${p?.Alumno?.Usuario?.nombre || '—'}?`)) return;
    try {
      await api.del(`/pagos/${p.id}`);
      loadAll();
    } catch (e) {
      alert(e.message || 'No se pudo eliminar');
    }
  };

  // ---- Filtrado ----
  const filtered = useMemo(() => {
    const t = (q || '').toLowerCase();
    return items.filter((p) => {
      if (metodoFilter && p.metodo !== metodoFilter) return false;
      const alumno = (p?.Alumno?.Usuario?.nombre || '').toLowerCase();
      const concepto = (p.concepto || '').toLowerCase();
      return alumno.includes(t) || concepto.includes(t);
    });
  }, [items, q, metodoFilter]);

  // ---- Estilos ----
  const s = {
    listCard: {
      height: 'calc(100vh - 330px)',
      overflowY: 'auto',
      overflowX: 'hidden',
      borderRadius: 16,
    },
    methodPill: (met) => {
      const map = {
        EFECTIVO: ['rgba(34,197,94,.12)','rgba(34,197,94,.45)','#16a34a'],
        TRANSFERENCIA: ['rgba(59,130,246,.12)','rgba(59,130,246,.45)','#2563eb'],
        TARJETA: ['rgba(245,158,11,.12)','rgba(245,158,11,.45)','#b45309'],
        OTRO: ['rgba(148,163,184,.12)','rgba(148,163,184,.45)','#64748b'],
      };
      const [bg, br, col] = map[met] || map.OTRO;
      return { background:bg, border:`1px solid ${br}`, color:col, padding:'2px 10px', borderRadius:999, fontSize:12, fontWeight:700 };
    }
  };

  return (
    <div className="container-fluid" style={{ padding: '6px 10px 14px' }}>
      {/* ===== Formulario ===== */}
      <div className="card" style={{ marginBottom: 12, borderRadius: 16, overflow:'hidden' }}>
        <div className="card-header" style={{ display:'flex', alignItems:'center', gap:8 }}>
          <span style={{ fontSize:18 }}>💵</span>
          <strong>Registrar pago</strong>
          <span className="badge-soft">Ingreso</span>
        </div>

        <form className="card-body" onSubmit={onSave}>
          <div className="row g-3">
            <div className="col-12 col-lg-3">
              <label className="form-label fw-bold">Alumno</label>
              <select className="form-select" value={form.alumno_id}
                onChange={(e) => setForm({ ...form, alumno_id: e.target.value })}>
                <option value="">-- Elegir --</option>
                {alumnos.map(a => (
                  <option key={a.id} value={a.id}>
                    {a?.Usuario?.nombre || '(sin nombre)'}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-6 col-lg-2">
              <label className="form-label fw-bold">Monto </label>
              <input type="number" className="form-control" min="0" step="0.01"
                value={form.monto} onChange={(e) => setForm({ ...form, monto: e.target.value })}/>
            </div>

            <div className="col-6 col-lg-2">
              <label className="form-label fw-bold">Método</label>
              <select className="form-select" value={form.metodo}
                onChange={(e) => setForm({ ...form, metodo: e.target.value })}>
                <option value="EFECTIVO">Efectivo</option>
                <option value="TRANSFERENCIA">Transferencia</option>
                <option value="TARJETA">Tarjeta</option>
                <option value="OTRO">Otro</option>
              </select>
            </div>

            <div className="col-6 col-lg-2">
              <label className="form-label fw-bold">Fecha</label>
              <input type="date" className="form-control"
                value={form.fecha} onChange={(e) => setForm({ ...form, fecha: e.target.value })}/>
            </div>

            <div className="col-12 col-lg-3">
              <label className="form-label fw-bold">Concepto</label>
              <input type="text" className="form-control" placeholder="Ej: Cuota Octubre"
                value={form.concepto} onChange={(e) => setForm({ ...form, concepto: e.target.value })}/>
            </div>
          </div>

          <div className="d-flex gap-2 mt-3">
            <button className="btn btn-success">Registrar</button>
          </div>
        </form>
      </div>

      {/* ===== Tabla ===== */}
      <div className="card" style={s.listCard}>
        <div className="card-header" style={{ display:'flex', alignItems:'center', gap:8 }}>
          <span style={{ fontSize:18 }}>🧾</span>
          <div className="d-flex align-items-center justify-content-between w-100">
            <div style={{ fontWeight: 800 }}>Pagos</div>
            <div className="d-flex align-items-center gap-2">
              <select className="form-select" style={{ width: 180 }}
                value={metodoFilter} onChange={(e) => setMetodoFilter(e.target.value)}>
                <option value="">Todos los métodos</option>
                <option value="EFECTIVO">Efectivo</option>
                <option value="TRANSFERENCIA">Transferencia</option>
                <option value="TARJETA">Tarjeta</option>
                <option value="OTRO">Otro</option>
              </select>
              <input className="form-control" placeholder="Buscar por alumno o concepto…"
                style={{ width: 300 }} value={q} onChange={(e) => setQ(e.target.value)}/>
              <span className="badge-soft">{filtered.length} registro{filtered.length !== 1 ? 's' : ''}</span>
            </div>
          </div>
        </div>

        <div className="table-responsive" style={{ overflowX: 'hidden' }}>
          <table className="table mb-0">
            <thead>
              <tr>
                <th>Alumno</th>
                <th>Monto</th>
                <th>Método</th>
                <th>Fecha</th>
                <th>Concepto</th>
                <th style={{ width: 120 }}></th>
              </tr>
            </thead>
            <tbody>
              {err && <tr><td colSpan={6} className="text-danger">{err}</td></tr>}

              {!loading && filtered.length === 0 && (
                <tr><td colSpan={6} className="small-muted">Sin datos</td></tr>
              )}

              {filtered.map((p) => (
                <tr key={p.id}>
                  <td>{p?.Alumno?.Usuario?.nombre || '—'}</td>
                  <td>{Number(p.monto).toLocaleString('en-US', { style: 'currency', currency: 'USD' })}</td>
                  <td><span style={s.methodPill(p.metodo)}>{p.metodo}</span></td>
                  <td>{p.fecha ? new Date(p.fecha).toLocaleDateString() : '—'}</td>
                  <td>{p.concepto || '—'}</td>
                  <td>
                    <button className="btn"
                      style={{ background: '#ef4444', borderColor: '#b91c1c', color: '#fff' }}
                      onClick={() => onDelete(p)}>
                      Borrar
                    </button>
                  </td>
                </tr>
              ))}

              {loading && <tr><td colSpan={6} className="small-muted">Cargando…</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
