// src/pages/Alumnos.jsx
import React, { useEffect, useMemo, useState } from 'react';
import { api } from '../api/client';

// Normaliza a YYYY-MM-DD
function toISO(val) {
  if (!val) return '';
  const s = String(val).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  if (s.includes('T')) return s.slice(0, 10);
  const m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (m) {
    const [_, d, mo, y] = m;
    return `${y}-${String(mo).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
  }
  return s;
}

export default function Alumnos() {
  // ---- data ----
  const [items, setItems] = useState([]);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');

  // form (unificado con register público)
  const emptyForm = {
    nombre: '',
    email: '',
    telefono: '',
    fecha_nacimiento: '',
    notas: '',
    password: '',
    repetirPassword: '',
  };
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState(null);

  // ---- effects ----
  const load = async () => {
    try {
      setLoading(true);
      const data = await api.get('/alumnos'); // backend ya devuelve Usuario incluido
      setItems(Array.isArray(data) ? data : []);
      setErr('');
    } catch (e) {
      setErr(e?.message || 'Error al cargar alumnos');
      setItems([]);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { load(); }, []);

  // ---- derived ----
  const filtered = useMemo(() => {
    const t = (q || '').toLowerCase();
    return items.filter(a =>
      (a?.Usuario?.nombre || '').toLowerCase().includes(t) ||
      (a?.Usuario?.email || '').toLowerCase().includes(t) ||
      (a?.Usuario?.telefono || '').toLowerCase().includes(t)
    );
  }, [items, q]);

  // ---- crud ----
  const onSave = async (e) => {
    e.preventDefault();

    const payload = {
      nombre: (form.nombre || '').trim(),
      email: (form.email || '').trim(),
      telefono: (form.telefono || '').trim(),
      fecha_nacimiento: form.fecha_nacimiento ? toISO(form.fecha_nacimiento) : null,
      notas: form.notas || '',
      password: form.password || '',
      repetirPassword: form.repetirPassword || '',
    };

    if (!payload.nombre) return alert('El nombre es obligatorio');
    if (!payload.email) return alert('El email es obligatorio');
    if (!editing) {
      // Alta NUEVA => usar /auth/register (unificado con el público)
      if (!payload.password || payload.password.length < 6) {
        return alert('La contraseña debe tener al menos 6 caracteres');
      }
      if (payload.password !== payload.repetirPassword) {
        return alert('Las contraseñas no coinciden');
      }
    }

    try {
      if (editing) {
        // Edición simple de campos “administrables” del perfil alumno/usuario
        // (si en tu backend ya tenés /alumnos/:id, dejalo como estaba)
        await api.put(`/alumnos/${editing.id}`, {
          nombre: payload.nombre,
          email: payload.email,
          telefono: payload.telefono,
          fecha_nacimiento: payload.fecha_nacimiento,
          notas: payload.notas,
        });
      } else {
        // Alta unificada = MISMO ENDPOINT que el register público
        await api.post('/auth/register', payload);
      }

      setForm(emptyForm);
      setEditing(null);
      await load();
    } catch (e) {
      alert(e?.response?.data?.error || e?.message || 'No se pudo guardar');
    }
  };

  const onEdit = (row) => {
    setEditing(row);
    setForm({
      nombre: row?.Usuario?.nombre || '',
      email: row?.Usuario?.email || '',
      telefono: row?.Usuario?.telefono || '',
      fecha_nacimiento: toISO(row?.fecha_nacimiento || ''),
      notas: row?.notas || '',
      password: '', // no se edita contraseña acá
      repetirPassword: '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const onDelete = async (row) => {
    if (!confirm(`¿Eliminar al alumno "${row?.Usuario?.nombre || ''}"?`)) return;
    try {
      await api.del(`/alumnos/${row.id}`);
      await load();
    } catch (e) {
      alert(e?.response?.data?.error || e?.message || 'No se pudo eliminar');
    }
  };

  const onCancel = () => {
    setEditing(null);
    setForm(emptyForm);
  };

  // ---- estilos locales (compacto) ----
  const s = {
    listCard: { minHeight: 260, overflow: 'hidden' },
    scrollBox: { height: 'calc(100vh - 360px)', overflowY: 'auto', overflowX: 'hidden' },
    stickyHead: { position: 'sticky', top: 0, zIndex: 2, background: 'var(--card, #ffffff)', boxShadow: '0 1px 0 rgba(0,0,0,0.06)' },
    noX: { overflowX: 'hidden' },
    control: { height: 36, padding: '6px 10px' },
  };

  const fmtAR = new Intl.DateTimeFormat('es-AR');

  return (
    <div className="container-fluid" style={{ padding: '6px 10px 14px' }}>
      {/* ===== Formulario arriba (unificado con register público) ===== */}
      <div className="card" style={{ marginBottom: 12 }}>
        <div className="card-header">
          <strong>{editing ? 'Editar alumno' : 'Registrar alumno'}</strong>
        </div>

        <form className="card-body" onSubmit={onSave} style={s.noX}>
          <div className="row g-3">
            <div className="col-12 col-md-4">
              <label className="form-label">Nombre</label>
              <input
                className="form-control"
                style={s.control}
                placeholder="Ej: Juan Pérez"
                value={form.nombre}
                onChange={(e) => setForm({ ...form, nombre: e.target.value })}
              />
            </div>

            <div className="col-12 col-md-4">
              <label className="form-label">Email</label>
              <input
                type="email"
                className="form-control"
                style={s.control}
                placeholder="nombre@dominio.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>

            <div className="col-12 col-md-4">
              <label className="form-label">Teléfono</label>
              <input
                className="form-control"
                style={s.control}
                placeholder="Ej: 5491122334455"
                value={form.telefono}
                onChange={(e) => setForm({ ...form, telefono: e.target.value })}
              />
            </div>

            <div className="col-12 col-md-3">
              <label className="form-label">Nacimiento</label>
              <input
                type="date"
                className="form-control"
                style={s.control}
                value={form.fecha_nacimiento || ''}
                onChange={(e) => setForm({ ...form, fecha_nacimiento: toISO(e.target.value) })}
              />
            </div>

            <div className="col-12 col-md-9">
              <label className="form-label">Notas</label>
              <textarea
                className="form-control"
                rows={3}
                placeholder="Observaciones, objetivos, lesiones, etc."
                value={form.notas}
                onChange={(e) => setForm({ ...form, notas: e.target.value })}
              />
            </div>

            {/* Campos de contraseña SOLO visibles en alta (como en el register público) */}
            {!editing && (
              <>
                <div className="col-12 col-md-3">
                  <label className="form-label">Contraseña</label>
                  <input
                    type="password"
                    className="form-control"
                    style={s.control}
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                  />
                </div>
                <div className="col-12 col-md-3">
                  <label className="form-label">Repetir contraseña</label>
                  <input
                    type="password"
                    className="form-control"
                    style={s.control}
                    value={form.repetirPassword}
                    onChange={(e) => setForm({ ...form, repetirPassword: e.target.value })}
                  />
                </div>
              </>
            )}
          </div>

          <div className="d-flex gap-2 mt-3">
            <button className="btn btn-success">
              {editing ? 'Guardar cambios' : 'Registrar alumno'}
            </button>
            {editing && (
              <button type="button" className="btn btn-outline-success" onClick={onCancel}>
                Cancelar
              </button>
            )}
          </div>
        </form>
      </div>

      {/* ===== Listado abajo con scroll interno ===== */}
      <div className="card" style={s.listCard}>
        <div className="card-header">
          <div className="d-flex align-items-center justify-content-between w-100">
            <div style={{ fontWeight: 700 }}>Alumnos registrados</div>
            <div className="d-flex align-items-center gap-2">
              <span className="badge-soft">{filtered.length} registro{filtered.length !== 1 ? 's' : ''}</span>
              <input
                className="form-control"
                placeholder="Buscar por nombre o email…"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                style={{ width: 320 }}
              />
            </div>
          </div>
        </div>

        <div style={s.scrollBox}>
          <div className="table-responsive" style={{ overflowX: 'hidden', margin: 0 }}>
            <table className="table mb-0">
              <thead style={s.stickyHead}>
                <tr>
                  <th>Nombre</th>
                  <th>Email</th>
                  <th>Teléfono</th>
                  <th>Nacimiento</th>
                  <th>Notas</th>
                  <th style={{ width: 140 }}></th>
                </tr>
              </thead>

              <tbody>
                {err && (
                  <tr>
                    <td colSpan={6} className="text-danger">{err}</td>
                  </tr>
                )}

                {!loading && filtered.length === 0 && !err && (
                  <tr>
                    <td colSpan={6} className="small-muted">Sin datos</td>
                  </tr>
                )}

                {filtered.map((a) => (
                  <tr key={a.id}>
                    <td>{a?.Usuario?.nombre || '—'}</td>
                    <td>{a?.Usuario?.email || '—'}</td>
                    <td>{a?.Usuario?.telefono || '—'}</td>
                    <td>
                      {a?.fecha_nacimiento
                        ? fmtAR.format(new Date(toISO(a.fecha_nacimiento)))
                        : '—'}
                    </td>
                    <td className="text-truncate" style={{ maxWidth: 360 }}>
                      {a?.notas || <span className="small-muted">—</span>}
                    </td>
                    <td>
                      <div className="d-flex gap-2">
                        <button className="btn btn-outline-success" onClick={() => onEdit(a)}>Editar</button>
                        <button
                          className="btn"
                          style={{ background: '#ef4444', borderColor: '#b91c1c', color: '#fff' }}
                          onClick={() => onDelete(a)}
                        >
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
