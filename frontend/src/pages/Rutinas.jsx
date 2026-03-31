// src/pages/Rutinas.jsx
import React, { useEffect, useMemo, useState } from 'react';
import { api } from '../api/client';
import RutinaEditorPorDia from '../components/RutinaEditorPorDia';

const DIAS = ['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'];

export default function Rutinas() {
  const [alumnos, setAlumnos] = useState([]);
  const [alumnoId, setAlumnoId] = useState('');
  const [rutinas, setRutinas] = useState([]);
  const [sel, setSel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');

  const [form, setForm] = useState({ tipoGeneral: true, nombre: '', objetivo: '', activa: true, asignarA: [] });

  const safeGet = async (u) => { try { return await api.get(u) } catch { return null } };

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const A = await safeGet('/alumnos');
        setAlumnos(Array.isArray(A) ? A : []);
        setErr('');
      } catch (e) {
        setErr(e.message || 'Error cargando alumnos');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const loadRutinas = async (id) => {
    setSel(null);
    try {
      setLoading(true);
      let R = [];
      if (id) R = await safeGet(`/rutinas?alumno_id=${id}`) || [];
      else R = await safeGet('/rutinas?tipo=GENERAL') || [];
      setRutinas(Array.isArray(R) ? R : []);
    } catch (e) {
      setErr(e.message || 'Error cargando rutinas');
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { loadRutinas(alumnoId); }, [alumnoId]);

  // Cargar una rutina completa (con Detalles)
  const ver = async (id) => {
    try {
      setLoading(true);
      const full = await safeGet(`/rutinas/${id}`);
      setSel(full || null);
    } catch (e) {
      setErr(e.message || 'No se pudo cargar la rutina');
    } finally {
      setLoading(false);
    }
  };

  const detalles = useMemo(() => {
    if (!sel) return [];
    const d = sel.Detalles || sel.detalles || [];
    return Array.isArray(d) ? d : [];
  }, [sel]);

  const crear = async (e) => {
    e.preventDefault();
    if (!form.nombre.trim()) return alert('Falta nombre');
    try {
      const payload = {
        nombre: form.nombre.trim(),
        objetivo: form.objetivo.trim(),
        activa: !!form.activa,
        tipo: form.tipoGeneral ? 'GENERAL' : 'PERSONAL',
        alumno_id: form.tipoGeneral ? null : alumnoId || null,
        asignar_a: form.tipoGeneral ? form.asignarA : [],
      };
      const r = await api.post('/rutinas', payload);

      // recargar listado para ver el contador correcto
      await loadRutinas(alumnoId);

      // y abrir la rutina recién creada con sus detalles completos (aunque aún no tenga)
      if (r?.id) await ver(r.id);

      setForm({ tipoGeneral: form.tipoGeneral, nombre: '', objetivo: '', activa: true, asignarA: [] });
    } catch (e2) {
      alert(e2.response?.data?.error || e2.message || 'Error al crear rutina');
    }
  };

  const borrar = async (r) => {
    if (!confirm(`¿Eliminar la rutina "${r.nombre}"?`)) return;
    try {
      await api.del(`/rutinas/${r.id}`);
      setSel(null);
      await loadRutinas(alumnoId);
    } catch (e) {
      alert(e.message || 'No se pudo eliminar');
    }
  };

  // Asignar / desasignar GENERALES al alumno
  const asignarAGuardar = async (r) => {
    if (!alumnoId) return alert('Elegí un alumno arriba');
    try {
      await api.post(`/rutinas/${r.id}/asignar`, { alumno_id: alumnoId });
      await loadRutinas(alumnoId);
      alert('Asignada');
    } catch (e) {
      alert(e.response?.data?.error || e.message || 'No se pudo asignar');
    }
  };
  const desasignarDeAlumno = async (r) => {
    if (!alumnoId) return alert('Elegí un alumno arriba');
    if (!confirm('Quitar esta rutina GENERAL del alumno?')) return;
    try {
      await api.post(`/rutinas/${r.id}/desasignar`, { alumno_id: alumnoId });
      await loadRutinas(alumnoId);
    } catch (e) {
      alert(e.response?.data?.error || e.message || 'No se pudo desasignar');
    }
  };

  // ---- estilos compactos ----
  const s = {
    headerBadge: { padding:'1px 6px', borderRadius:999, fontSize:12, background:'rgba(16,185,129,.10)', border:'1px solid rgba(16,185,129,.35)', color:'#0f766e' },
    grid: { display:'grid', gridTemplateColumns:'repeat(3, minmax(0, 1fr))', gap:8 },
    cardTall: { minHeight: 'calc(100vh - 320px)', display:'flex', flexDirection:'column', borderRadius:16, overflow:'hidden' },
    header: { display:'flex', alignItems:'center', gap:6, padding:'6px 10px' },
    body: { padding:'6px 10px', flex:1, overflow:'auto', minHeight:0 },
    stickyHead: { position:'sticky', top:0, zIndex:2, background:'var(--card, #fff)', boxShadow:'0 1px 0 rgba(0,0,0,.06)' },
    control: { height: 30, padding: '3px 7px', fontSize: 13, lineHeight: '1.2' },
    table: { fontSize: 13, lineHeight: 1.15 },
    thtd: { padding: '4px 8px' },
    pagePadBottom: { padding: '6px 10px 24px' }
  };
  const compactCell = (props={}) => ({ ...props, style: { ...(props.style||{}), ...s.thtd } });

  return (
    <div className="container-fluid page-stacked" style={s.pagePadBottom}>
      <div className="card" style={{ marginBottom: 8, borderRadius:16, overflow:'hidden' }}>
        <div className="card-body" style={{ display:'flex', gap: 8, alignItems:'center', padding:'6px 10px' }}>
          <span style={{ fontSize:15 }}>🧑‍🎓</span>
          <div style={{ fontWeight: 700 }}>Alumno</div>
          <select
            value={alumnoId}
            onChange={(e) => setAlumnoId(e.target.value)}
            style={{ minWidth: 300, ...s.control }}
          >
            <option value="">-- Elegir alumno -- (ver biblioteca)</option>
            {alumnos.map(a => (
              <option key={a.id} value={a.id}>{a?.Usuario?.nombre || '(sin nombre)'}</option>
            ))}
          </select>
        </div>
      </div>

      <div style={s.grid} className="ru-grid">
        {/* Lista */}
        <div className="card" style={s.cardTall}>
          <div className="card-header" style={s.header}>
            <span style={{ fontSize:15 }}>📚</span>
            <strong>Rutinas</strong>
            <span style={{ ...s.headerBadge, marginLeft:'auto' }}>{rutinas.length} registro{rutinas.length!==1?'s':''}</span>
          </div>
          <div className="card-body" style={s.body}>
            {loading && <div className="small-muted">Cargando…</div>}
            {!loading && rutinas.length === 0 && <div className="small-muted">Sin rutinas</div>}

            <div className="table-responsive">
              <table className="table mb-0" style={s.table}>
                <thead style={s.stickyHead}>
                  <tr>
                    <th {...compactCell()}>Nombre</th>
                    <th {...compactCell()}>Objetivo</th>
                    <th {...compactCell()}>Tipo</th>
                    <th {...compactCell()}>Estado</th>
                    <th {...compactCell()}>Ejerc.</th>
                    <th {...compactCell()}></th>
                  </tr>
                </thead>
                <tbody>
                  {rutinas.map(r => {
                    const count = (r?.ejerc ?? r?.ejercicios ?? (r.Detalles || r.detalles || []).length) || 0;
                    return (
                      <tr key={r.id} style={sel?.id === r.id ? { background: 'rgba(34,197,94,.08)' } : undefined}>
                        <td {...compactCell()}>{r.nombre}</td>
                        <td {...compactCell({ className:'text-truncate', title:r.objetivo || '' })}>
                          {r.objetivo || '—'}
                        </td>
                        <td {...compactCell()}>{r.tipo}</td>
                        <td {...compactCell()}>{r.activa ? 'Activa' : 'Inactiva'}</td>
                        <td {...compactCell()}>{count}</td>
                        <td {...compactCell()}>
                          <div className="row-actions" style={{ display:'flex', gap:6 }}>
                            <button className="btn btn-outline" onClick={() => ver(r.id)}>Ver</button>
                            <button className="btn danger" onClick={() => borrar(r)}>Borrar</button>
                            {alumnoId && r.tipo === 'GENERAL' && (
                              <>
                                <button className="btn btn-outline-success" onClick={() => asignarAGuardar(r)}>Asignar</button>
                                <button className="btn btn-outline-warning" onClick={() => desasignarDeAlumno(r)}>Quitar</button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Detalle */}
        <div className="card" style={s.cardTall}>
          <div className="card-header" style={s.header}>
            <span style={{ fontSize:15 }}>🧾</span>
            <strong>Detalle de rutina</strong>
          </div>
          <div className="card-body" style={s.body}>
            {!sel && <div className="small-muted">Elegí una rutina de la lista (o creá una nueva)</div>}

            {sel && (
              <>
                <div style={{ marginBottom: 6 }}>
                  <div className="fw-bold">{sel.nombre}</div>
                  <div className="small-muted">{sel.objetivo || '—'}</div>
                </div>

                <div className="table-responsive">
                  <table className="table mb-2" style={s.table}>
                    <thead style={s.stickyHead}>
                      <tr>
                        <th {...compactCell()}>Día</th>
                        <th {...compactCell()}>Ejercicio</th>
                        <th {...compactCell()}>Series</th>
                        <th {...compactCell()}>Reps</th>
                        <th {...compactCell()}>Peso</th>
                        <th {...compactCell()}>Descanso</th>
                        <th {...compactCell()}>Notas</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(detalles || []).length === 0 && (
                        <tr><td colSpan={7} className="small-muted" style={{ padding:'7px 8px' }}>Sin ejercicios</td></tr>
                      )}
                      {(detalles || []).map((d, i) => (
                        <tr key={d.id || i}>
                          <td {...compactCell()}>{d.dia || '—'}</td>
                          <td {...compactCell()}>{d.ejercicio || d.Ejercicio?.nombre || '—'}</td>
                          <td {...compactCell()}>{d.series ?? '—'}</td>
                          <td {...compactCell()}>{d.reps ?? '—'}</td>
                          <td {...compactCell()}>{d.peso ?? '—'}</td>
                          <td {...compactCell()}>{d.descanso ?? '—'}</td>
                          <td {...compactCell({ className:'text-truncate', title: d.notas || '' })}>
                            {d.notas || '—'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <RutinaEditorPorDia rutinaId={sel.id} />
              </>
            )}
          </div>
        </div>

        {/* Crear */}
        <div className="card" style={s.cardTall}>
          <div className="card-header" style={s.header}>
            <span style={{ fontSize:15 }}>➕</span>
            <strong>Crear rutina</strong>
          </div>
          <form className="card-body" onSubmit={crear} style={s.body}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
              <div className="small-muted" style={{ width: 38 }}>Tipo:</div>
              <label className="switch" title="GENERAL (biblioteca)">
                <input
                  type="checkbox"
                  checked={form.tipoGeneral}
                  onChange={e => setForm({ ...form, tipoGeneral: e.target.checked })}
                />
                <span className="track"><span className="dot" /></span>
              </label>
              <div className="small-muted">{form.tipoGeneral ? 'GENERAL (biblioteca)' : 'PERSONAL (alumno)'}</div>
            </div>

            <div>
              <label className="form-label">Nombre</label>
              <input
                placeholder="Ej: Fuerza 3 días"
                value={form.nombre}
                onChange={e => setForm({ ...form, nombre: e.target.value })}
                style={s.control}
              />
            </div>

            <div style={{ marginTop: 8 }}>
              <label className="form-label">Objetivo</label>
              <input
                placeholder="Hipertrofia / Fuerza / Resistencia…"
                value={form.objetivo}
                onChange={e => setForm({ ...form, objetivo: e.target.value })}
                style={s.control}
              />
            </div>

            <div style={{ marginTop: 8 }}>
              <label className="switch">
                <input type="checkbox" checked={form.activa} onChange={e => setForm({ ...form, activa: e.target.checked })}/>
                <span className="track"><span className="dot" /></span>
                <span className="ms-2">Rutina activa</span>
              </label>
            </div>

            {form.tipoGeneral && !alumnoId && (
              <div style={{ marginTop: 10 }}>
                <label className="form-label">Asignar ahora a alumnos (opcional)</label>
                <select
                  multiple
                  size={7}
                  value={form.asignarA}
                  onChange={e => {
                    const opts = Array.from(e.target.selectedOptions).map(o => o.value);
                    setForm(prev => ({ ...prev, asignarA: opts }));
                  }}
                  style={{ width: '100%', ...s.control, padding:'4px 6px', height:'auto', minHeight: 160 }}
                >
                  {alumnos.map(a => (
                    <option key={a.id} value={a.id}>{a?.Usuario?.nombre || '(sin nombre)'}</option>
                  ))}
                </select>
                <div className="small-muted">Tip: Ctrl/Cmd + click para seleccionar varios.</div>
              </div>
            )}

            {!form.tipoGeneral && !alumnoId && (
              <div className="small-muted" style={{ marginTop: 6 }}>
                Elegí un alumno (arriba) para habilitar la creación.
              </div>
            )}

            <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
              <button className="btn btn-success" disabled={!form.tipoGeneral && !alumnoId}>Crear</button>
            </div>
          </form>
        </div>
      </div>

      {err && <div className="text-danger" style={{ marginTop: 6 }}>{err}</div>}
    </div>
  );
}
