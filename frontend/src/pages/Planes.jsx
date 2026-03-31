// src/pages/Planes.jsx
import React, { useEffect, useMemo, useState } from 'react';
import { api } from '../api/client';

export default function Planes() {
  // ---- data ----
  const [items, setItems] = useState([]);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');

  // form
  const emptyForm = {
    nombre: '',
    precio: 0,
    duracion_dias: 30,
    detalle: '',
    descripcion: '',
    activo: true,
  };
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState(null);
  const [precioOriginal, setPrecioOriginal] = useState(0);

  // helpers
  const toNumber = (v) => {
    if (v === '' || v === null || v === undefined) return 0;
    const n = Number(v);
    return Number.isFinite(n) ? n : 0;
  };

  // ---- effects ----
  const load = async () => {
    try {
      setLoading(true);
      const data = await api.get('/planes');
      const normalized = (Array.isArray(data) ? data : []).map(p => ({
        ...p,
        precio: toNumber(p.precio),
      }));
      setItems(normalized);
      setErr('');
    } catch (e) {
      setErr(e.message || 'Error al cargar planes');
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { load(); }, []);

  // ---- derived ----
  const filtered = useMemo(() => {
    const t = (q || '').toLowerCase();
    return items.filter(p =>
      (p.nombre || '').toLowerCase().includes(t) ||
      (p.descripcion || '').toLowerCase().includes(t)
    );
  }, [items, q]);

  // ---- crud ----
  const onSave = async (e) => {
    e.preventDefault();
    try {
      const nombre = form.nombre?.trim();
      if (!nombre) return alert('El nombre es obligatorio');

      const payloadBase = {
        nombre,
        duracion_dias: toNumber(form.duracion_dias),
        detalle: form.detalle || '',
        descripcion: form.descripcion || '',
        activo: !!form.activo,
      };

      if (editing) {
        const nuevoPrecio = toNumber(form.precio);
        if (nuevoPrecio !== toNumber(precioOriginal)) {
          await api.patch(`/planes/${editing.id}/precio`, { precio: nuevoPrecio, moneda: 'ARS' });
        }
        await api.put(`/planes/${editing.id}`, payloadBase);
      } else {
        const payload = { ...payloadBase, precio: toNumber(form.precio) };
        await api.post('/planes', payload);
      }

      setForm(emptyForm);
      setEditing(null);
      setPrecioOriginal(0);
      await load();
    } catch (e) {
      alert(e.message || 'No se pudo guardar');
    }
  };

  const onEdit = (row) => {
    setEditing(row);
    setForm({
      nombre: row.nombre || '',
      precio: toNumber(row.precio),
      duracion_dias: row.duracion_dias ?? 0,
      detalle: row.detalle || '',
      descripcion: row.descripcion || '',
      activo: !!row.activo,
    });
    setPrecioOriginal(toNumber(row.precio));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const onDelete = async (row) => {
    if (!confirm(`¿Eliminar el plan "${row.nombre}"?`)) return;
    try {
      await api.del(`/planes/${row.id}`);
      load();
    } catch (e) {
      alert(e.message || 'No se pudo eliminar');
    }
  };

  const onCancel = () => {
    setEditing(null);
    setForm(emptyForm);
    setPrecioOriginal(0);
  };

  // ---- styles (altura + scroll interno + thead sticky) ----
  const s = {
    listCard: {
      minHeight: 'calc(100vh - 220px)',
      display: 'flex',
      flexDirection: 'column',
      borderRadius: 16,
      overflow: 'hidden',
    },
    scrollBox: {
      flex: 1,
      overflowY: 'auto',
      overflowX: 'hidden',
    },
    stickyHead: {
      position: 'sticky',
      top: 0,
      zIndex: 2,
      background: 'var(--card, #fff)',
      boxShadow: '0 1px 0 rgba(0,0,0,.06)',
    },
    noX: { overflowX: 'hidden' },
    badge: { padding:'2px 10px', borderRadius:999, fontSize:12, background:'rgba(16,185,129,.10)', border:'1px solid rgba(16,185,129,.35)', color:'#0f766e' }
  };

  return (
    <div className="container-fluid" style={{ padding: '6px 10px 14px' }}>
      {/* ===== Formulario ===== */}
      <div className="card" style={{ marginBottom: 12, borderRadius:16, overflow:'hidden' }}>
        <div className="card-header" style={{ display:'flex', alignItems:'center', gap:10 }}>
          <span style={{ fontSize:18 }}>📦</span>
          <strong>{editing ? 'Editar plan' : 'Crear plan'}</strong>
        </div>

        <form className="card-body" onSubmit={onSave} style={s.noX}>
          <div className="row g-3">
            <div className="col-12 col-md-5">
              <label className="form-label">Nombre</label>
              <input
                className="form-control"
                placeholder="Ej: Mensual, Trimestral…"
                value={form.nombre}
                onChange={(e) => setForm({ ...form, nombre: e.target.value })}
              />
            </div>

            <div className="col-6 col-md-3">
              <label className="form-label">Precio (ARS)</label>
              <input
                type="number"
                className="form-control"
                min="0" step="1"
                value={form.precio}
                onChange={(e) => setForm({ ...form, precio: e.target.value })}
              />
              <div className="small-muted mt-1">
                {toNumber(form.precio).toLocaleString('es-AR', { style: 'currency', currency: 'ARS' })}
              </div>
              {editing && toNumber(form.precio) !== toNumber(precioOriginal) && (
                <div className="mt-1" style={{ color: '#a16207' }}>
                  Se registrará cambio de precio (historial) al guardar.
                </div>
              )}
            </div>

            <div className="col-6 col-md-2">
              <label className="form-label">Duración (días)</label>
              <input
                type="number"
                className="form-control"
                min="1" step="1"
                value={form.duracion_dias}
                onChange={(e) => setForm({ ...form, duracion_dias: e.target.value })}
              />
            </div>

            <div className="col-12 col-md-2 d-flex align-items-end">
              <label className="switch" title="Plan activo">
                <input
                  type="checkbox"
                  checked={!!form.activo}
                  onChange={(e) => setForm({ ...form, activo: e.target.checked })}
                />
                <span className="track"><span className="dot" /></span>
                <span className="ms-2">Plan activo</span>
              </label>
            </div>

            <div className="col-12 col-lg-6">
              <label className="form-label">Detalle</label>
              <textarea
                className="form-control"
                rows={3}
                placeholder="Notas internas: beneficios, restricciones, etc."
                value={form.detalle}
                onChange={(e) => setForm({ ...form, detalle: e.target.value })}
              />
            </div>

            <div className="col-12 col-lg-6">
              <label className="form-label">Descripción (visible)</label>
              <textarea
                className="form-control"
                rows={3}
                placeholder="Descripción corta para mostrar al alumno"
                value={form.descripcion}
                onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
              />
            </div>
          </div>

          <div className="d-flex gap-2 mt-3">
            <button className="btn btn-success">
              {editing ? 'Guardar cambios' : 'Crear plan'}
            </button>
            {editing && (
              <button type="button" className="btn btn-outline-success" onClick={onCancel}>
                Cancelar
              </button>
            )}
          </div>
        </form>
      </div>

      {/* ===== Listado ===== */}
      <div className="card" style={s.listCard}>
        <div className="card-header" style={{ display:'flex', alignItems:'center', gap:8 }}>
          <span style={{ fontSize:18 }}>🗂️</span>
          <div className="d-flex align-items-center justify-content-between w-100">
            <div style={{ fontWeight: 800 }}>Planes</div>
            <div className="d-flex align-items-center gap-2">
              <span style={s.badge}>{filtered.length} registro{filtered.length !== 1 ? 's' : ''}</span>
              <input
                className="form-control"
                placeholder="Buscar…"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                style={{ width: 280 }}
              />
            </div>
          </div>
        </div>

        <div style={s.scrollBox}>
          <div className="table-responsive" style={{ overflowX: 'hidden' }}>
            <table className="table mb-0">
              <thead style={s.stickyHead}>
                <tr>
                  <th>Nombre</th>
                  <th>Descripción</th>
                  <th>Precio</th>
                  <th>Duración (días)</th>
                  <th>Estado</th>
                  <th style={{ width: 140 }}></th>
                </tr>
              </thead>

              <tbody>
                {err && (
                  <tr>
                    <td colSpan={6} className="text-danger">{err}</td>
                  </tr>
                )}

                {!loading && filtered.length === 0 && (
                  <tr>
                    <td colSpan={6} className="small-muted">Sin datos</td>
                  </tr>
                )}

                {filtered.map((p) => (
                  <tr key={p.id}>
                    <td>{p.nombre}</td>
                    <td className="text-truncate" style={{ maxWidth: 380 }}>
                      {p.descripcion || <span className="small-muted">—</span>}
                    </td>
                    <td>{toNumber(p.precio).toLocaleString('es-AR', { style: 'currency', currency: 'ARS' })}</td>
                    <td>{p.duracion_dias ?? '—'}</td>
                    <td>
                      {p.activo
                        ? <span className="badge-soft">Activo</span>
                        : <span className="badge-soft" style={{ background: 'rgba(239,68,68,.12)', borderColor: 'rgba(239,68,68,.35)', color: '#fecaca' }}>Inactivo</span>}
                    </td>
                    <td>
                      <div className="d-flex gap-2">
                        <button className="btn btn-outline-success" onClick={() => onEdit(p)}>Editar</button>
                        <button className="btn" style={{ background: '#ef4444', borderColor: '#b91c1c', color: '#fff' }} onClick={() => onDelete(p)}>
                          Borrar
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {loading && (
                  <tr>
                    <td colSpan={6} className="small-muted">Cargando…</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
