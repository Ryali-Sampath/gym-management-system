// src/pages/Turnos.jsx
import React, { useEffect, useMemo, useState } from 'react'
import { api } from '../api/client'

export default function Turnos() {
  // ---- estado base ----
  const [clases, setClases] = useState([])
  const [alumnos, setAlumnos] = useState([])
  const [loading, setLoading] = useState(true)
  const [err, setErr] = useState('')
  const [q, setQ] = useState('')

  // formularios
  const [form, setForm] = useState({ clase_id: '', alumno_id: '' })
  const [newClase, setNewClase] = useState({
    nombre: '',
    fecha_hora: '',
    cupo_max: '',
    sin_limite: false,
    cancel_limit_horas: 1,
  })

  // reservas por clase (cache local)
  // { [claseId]: { loading: bool, rows: ReservaTurno[] } }
  const [reservasByClase, setReservasByClase] = useState({})
  const [openClaseId, setOpenClaseId] = useState(null) // fila expandida

  const safeGet = async (u) => { try { return await api.get(u) } catch { return null } }

  // ---- carga inicial ----
  const loadData = async () => {
    try {
      setLoading(true)
      const [C, A] = await Promise.all([safeGet('/clases'), safeGet('/alumnos')])
      setClases(Array.isArray(C) ? C : [])
      setAlumnos(Array.isArray(A) ? A : [])
      setErr('')
    } catch (e) {
      setErr(e.message || 'No se pudo cargar')
    } finally {
      setLoading(false)
    }
  }
  useEffect(() => { loadData() }, [])

  // ---- helpers ----
  const fmtDate = (d) => {
    try { return new Date(d).toLocaleString() } catch { return d || '—' }
  }
  const alumnoName = (id) => {
    const a = alumnos.find(x => x.id === id)
    return a?.Usuario?.nombre || `#${id}`
  }

  // ---- filtros ----
  const list = useMemo(() => {
    const t = (q || '').toLowerCase()
    return (clases || []).filter(c => {
      if (!t) return true
      const nombre = (c.nombre || c.titulo || '').toLowerCase()
      const fh = String(c.fecha_hora || c.fecha || '').toLowerCase()
      return nombre.includes(t) || fh.includes(t)
    })
  }, [clases, q])

  // ---- reservas por clase ----
  const cargarReservas = async (claseId) => {
    setReservasByClase(prev => ({ ...prev, [claseId]: { ...(prev[claseId]||{}), loading: true } }))
    try {
      const rs = await safeGet(`/turnos/reservas?clase_id=${claseId}`)
      const rows = Array.isArray(rs) ? rs : []
      setReservasByClase(prev => ({ ...prev, [claseId]: { loading: false, rows } }))
    } catch {
      setReservasByClase(prev => ({ ...prev, [claseId]: { loading: false, rows: [] } }))
    }
  }

  const toggleOpen = async (claseId) => {
    if (openClaseId === claseId) {
      setOpenClaseId(null)
      return
    }
    setOpenClaseId(claseId)
    if (!reservasByClase[claseId]?.rows) {
      await cargarReservas(claseId)
    }
  }

  // ---- crear clase ----
  const crearClase = async (e) => {
    e.preventDefault()
    if (!newClase.nombre.trim()) return alert('Falta el nombre')
    if (!newClase.fecha_hora) return alert('Elegí fecha y hora')

    try {
      const payload = {
        nombre: newClase.nombre.trim(),
        fecha_hora: newClase.fecha_hora,
        cupo_max: newClase.sin_limite ? null : Number(newClase.cupo_max || 0),
        sin_limite: !!newClase.sin_limite,
        cancel_limit_horas: Number(newClase.cancel_limit_horas || 0),
      }

      await api.post('/clases', payload)
      setNewClase({ nombre: '', fecha_hora: '', cupo_max: '', sin_limite: false, cancel_limit_horas: 1 })
      await loadData()
      alert('Clase creada correctamente')
    } catch (e2) {
      alert(e2.message || 'No se pudo crear la clase')
    }
  }

  // ---- reservar (general) ----
  const reservar = async (e) => {
    e.preventDefault()
    if (!form.clase_id) return alert('Elegí una clase')
    if (!form.alumno_id) return alert('Elegí un alumno')
    try {
      await api.post('/turnos/reservas', { clase_id: form.clase_id, alumno_id: form.alumno_id })
      setForm({ clase_id: '', alumno_id: '' })
      await loadData()
      if (openClaseId && String(openClaseId) === String(form.clase_id)) await cargarReservas(openClaseId)
      alert('Reserva realizada')
    } catch (e) {
      alert(e.message || 'No se pudo reservar')
    }
  }

  // ---- reservar (en fila) ----
  const reservarInline = async (claseId, alumnoId, clearCb) => {
    if (!alumnoId) return alert('Elegí un alumno')
    try {
      await api.post('/turnos/reservas', { clase_id: claseId, alumno_id: alumnoId })
      await loadData()
      await cargarReservas(claseId)
      clearCb?.()
    } catch (e) {
      alert(e.message || 'No se pudo reservar')
    }
  }

  // ---- cancelar reserva ----
  const cancelar = async (reserva) => {
    if (!confirm('¿Cancelar esta reserva?')) return
    try {
      await api.post(`/turnos/reservas/${reserva.id}/cancel`)
      await loadData()
      if (openClaseId && String(openClaseId) === String(reserva.clase_id)) await cargarReservas(openClaseId)
    } catch (e) {
      alert(e.message || 'No se pudo cancelar')
    }
  }

  // ---- estilos compactos / visual polish ----
  const s = {
    grid: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr 1fr',
      gap: 10,
    },
    header: {
      display: 'flex',
      alignItems: 'center',
      gap: 8,
      padding: '6px 10px'
    },
    body: {
      padding: '8px 10px',
      flex: 1,
      overflow: 'auto',
      minHeight: 0
    },
    cardTall: {
      minHeight: 'calc(100vh - 300px)',
      display: 'flex',
      flexDirection: 'column',
      borderRadius: 16,
      overflow: 'hidden'
    },
    control: {
      height: 32,
      padding: '4px 8px',
      fontSize: 13.5,
      lineHeight: '1.2'
    },
    table: { fontSize: 13.5, lineHeight: 1.2 },
    thtd: { padding: '6px 8px' },
    stickyHead: {
      position: 'sticky',
      top: 0,
      zIndex: 2,
      background: 'var(--card, #fff)',
      boxShadow: '0 1px 0 rgba(0,0,0,.06)'
    },
    badge: {
      padding: '1px 8px',
      borderRadius: 999,
      fontSize: 12,
      background: 'rgba(16,185,129,.10)',
      border: '1px solid rgba(16,185,129,.35)',
      color: '#0f766e'
    }
  }
  const compactCell = (props = {}) => ({ ...props, style: { ...(props.style || {}), ...s.thtd } })

  // ---- UI helpers ----
  const scrollBody = { overflow: 'auto', minHeight: 0, flex: '1 1 auto' }
  const Cupo = ({ c }) => (
    <span style={{ padding: '2px 8px', borderRadius: 999, border: '1px solid rgba(2,132,199,.35)', background: 'rgba(59,130,246,.06)', fontSize: 12 }}>
      {c.sin_limite ? 'Sin límite' : `${c.cupo_usado ?? c.reservados ?? 0}/${c.cupo_max ?? c.cupo ?? '—'}`}
    </span>
  )

  return (
    <div className="container-fluid page-stacked" style={{ padding: '6px 10px 14px' }}>
      <h2 style={{ margin: '0 0 8px', fontWeight: 800, display:'flex', alignItems:'center', gap:8 }}>
        🗓️ Turnos / Clases
      </h2>

      <div className="turnos-grid" style={s.grid}>
        {/* === Crear nueva clase === */}
        <div className="card" style={s.cardTall}>
          <div className="card-header" style={s.header}><strong>➕ Crear clase</strong></div>
          <form className="card-body" onSubmit={crearClase} style={s.body}>
            <div>
              <label className="form-label">Nombre</label>
              <input
                placeholder="Ej: Crossfit Avanzado"
                value={newClase.nombre}
                onChange={e => setNewClase({ ...newClase, nombre: e.target.value })}
                style={s.control}
              />
            </div>

            <div style={{ marginTop: 8 }}>
              <label className="form-label">Fecha y hora</label>
              <input
                type="datetime-local"
                value={newClase.fecha_hora}
                onChange={e => setNewClase({ ...newClase, fecha_hora: e.target.value })}
                style={s.control}
              />
            </div>

            <div style={{ marginTop: 8 }}>
              <label className="form-label">Cupo máximo</label>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <input
                  type="number"
                  min="1"
                  placeholder="Ej: 10"
                  value={newClase.cupo_max}
                  onChange={e => setNewClase({ ...newClase, cupo_max: e.target.value })}
                  disabled={newClase.sin_limite}
                  style={s.control}
                />
                <label className="switch">
                  <input
                    type="checkbox"
                    checked={newClase.sin_limite}
                    onChange={e => setNewClase({ ...newClase, sin_limite: e.target.checked })}
                  />
                  <span className="track"><span className="dot" /></span>
                  <span className="ms-2">Sin límite</span>
                </label>
              </div>
            </div>

            <div style={{ marginTop: 8 }}>
              <label className="form-label">Límite para cancelar (horas antes)</label>
              <input
                type="number"
                min="0"
                value={newClase.cancel_limit_horas}
                onChange={e => setNewClase({ ...newClase, cancel_limit_horas: e.target.value })}
                style={s.control}
              />
              <div className="small-muted">Ej: 1 = los alumnos pueden darse de baja hasta 1h antes del inicio</div>
            </div>

            <div style={{ display: 'flex', gap: 10, marginTop: 10 }}>
              <button className="btn btn-success">Crear</button>
            </div>
          </form>
        </div>

        {/* === Lista de clases con inscriptos === */}
        <div className="card" style={s.cardTall}>
          <div className="card-header" style={{ ...s.header, justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <strong>📋 Clases</strong>
              <span style={s.badge}>{list.length} registro{list.length !== 1 ? 's' : ''}</span>
            </div>
            <input placeholder="Buscar…" value={q} onChange={e => setQ(e.target.value)} style={{ width: 260, ...s.control }} />
          </div>

          <div className="card-body" style={scrollBody}>
            <table className="table mb-0" style={s.table}>
              <thead style={s.stickyHead}>
                <tr>
                  <th {...compactCell({ style:{ width: 260, ...s.thtd } })}>Clase</th>
                  <th {...compactCell()}>Fecha/Hora</th>
                  <th {...compactCell({ style:{ width: 120, ...s.thtd } })}>Cupo</th>
                  <th {...compactCell({ style:{ width: 170, ...s.thtd } })}></th>
                </tr>
              </thead>
              <tbody>
                {loading && <tr><td colSpan={4} className="small-muted" style={{ padding:'7px 8px' }}>Cargando…</td></tr>}
                {!loading && list.length === 0 && <tr><td colSpan={4} className="small-muted" style={{ padding:'7px 8px' }}>Sin datos</td></tr>}

                {list.map(c => {
                  const abierto = openClaseId === c.id
                  const cache = reservasByClase[c.id]
                  const rows = cache?.rows || []
                  return (
                    <React.Fragment key={c.id}>
                      <tr>
                        <td {...compactCell()}>{c.nombre || c.titulo || '—'}</td>
                        <td {...compactCell()}>{fmtDate(c.fecha_hora || c.fecha)}</td>
                        <td {...compactCell()}><Cupo c={c} /></td>
                        <td {...compactCell()}>
                          <div className="d-flex gap-2">
                            <button className="btn btn-outline-success" onClick={() => toggleOpen(c.id)}>
                              {abierto ? 'Ocultar inscriptos' : 'Ver inscriptos'}
                            </button>
                          </div>
                        </td>
                      </tr>

                      {abierto && (
                        <tr>
                          <td colSpan={4} style={{ background: 'var(--bg-2)', paddingTop: 8, paddingBottom: 8 }}>
                            {/* bloque de reservas */}
                            <div className="d-flex flex-column gap-3">
                              <div className="d-flex align-items-center justify-content-between">
                                <div style={{ fontWeight: 700 }}>Inscriptos</div>
                                {cache?.loading && <div className="small-muted">Cargando…</div>}
                              </div>

                              <div className="table-responsive">
                                <table className="table" style={s.table}>
                                  <thead style={s.stickyHead}>
                                    <tr>
                                      <th {...compactCell()}>Alumno</th>
                                      <th {...compactCell()}>Estado</th>
                                      <th {...compactCell()}>Reservado</th>
                                      <th {...compactCell({ style:{ width: 160, ...s.thtd } })}></th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {rows.length === 0 && (
                                      <tr><td colSpan={4} className="small-muted" style={{ padding:'7px 8px' }}>Sin inscriptos</td></tr>
                                    )}
                                    {rows.map(r => {
                                      const ok = (r.estado || '').toUpperCase() !== 'CANCELADO'
                                      return (
                                        <tr key={r.id}>
                                          <td {...compactCell()}>{alumnoName(r.alumno_id)}</td>
                                          <td {...compactCell()}>
                                            <span
                                              style={{
                                                display:'inline-block', padding:'2px 8px', borderRadius:999,
                                                fontSize:12, border:'1px solid',
                                                borderColor: ok ? 'rgba(34,197,94,.45)' : 'rgba(239,68,68,.45)',
                                                color:      ok ? '#16a34a' : '#b91c1c',
                                                background: ok ? 'rgba(34,197,94,.12)' : 'rgba(239,68,68,.12)'
                                              }}
                                            >
                                              {ok ? 'RESERVADO' : 'CANCELADO'}
                                            </span>
                                          </td>
                                          <td {...compactCell()}>{r.createdAt ? new Date(r.createdAt).toLocaleString() : '—'}</td>
                                          <td {...compactCell()}>
                                            {ok && (
                                              <button className="btn danger" onClick={() => cancelar(r)}>
                                                Cancelar
                                              </button>
                                            )}
                                          </td>
                                        </tr>
                                      )
                                    })}
                                  </tbody>
                                </table>
                              </div>

                              {/* alta manual rápida */}
                              <InlineAlta
                                clase={c}
                                alumnos={alumnos}
                                onAdd={(alumnoId, clear) => reservarInline(c.id, alumnoId, clear)}
                              />
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* === Formulario de reserva general === */}
        <div className="card" style={s.cardTall}>
          <div className="card-header" style={s.header}><strong>✅ Reservar</strong></div>
          <form className="card-body" onSubmit={reservar} style={s.body}>
            <div>
              <label className="form-label">Clase</label>
              <select value={form.clase_id} onChange={e => setForm({ ...form, clase_id: e.target.value })} style={s.control}>
                <option value="">-- Elegir --</option>
                {clases.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.nombre || c.titulo || 'Clase'} — {fmtDate(c.fecha_hora || c.fecha)}
                  </option>
                ))}
              </select>
            </div>

            <div style={{ marginTop: 8 }}>
              <label className="form-label">Alumno</label>
              <select value={form.alumno_id} onChange={e => setForm({ ...form, alumno_id: e.target.value })} style={s.control}>
                <option value="">-- Elegir --</option>
                {alumnos.map(a => (
                  <option key={a.id} value={a.id}>{a?.Usuario?.nombre || '(sin nombre)'}</option>
                ))}
              </select>
            </div>

            <div style={{ display: 'flex', gap: 10, marginTop: 10 }}>
              <button className="btn btn-success">Reservar</button>
              <button type="button" className="btn btn-outline" onClick={() => setForm({ clase_id: '', alumno_id: '' })}>Limpiar</button>
            </div>

            <div className="small-muted" style={{ marginTop: 8 }}>
              La reserva queda sujeta al cupo disponible de la clase seleccionada.
            </div>
          </form>
        </div>
      </div>

      {err && <div className="text-danger" style={{ marginTop: 8 }}>{err}</div>}
    </div>
  )
}

/** Sub-componente: alta manual rápida de alumno en una clase (dentro del desplegable) */
function InlineAlta({ clase, alumnos, onAdd }) {
  const [alumnoId, setAlumnoId] = useState('')
  const clear = () => setAlumnoId('')

  return (
    <div style={{ borderTop:'1px solid var(--border, rgba(0,0,0,.08))', paddingTop: 8 }}>
      <div className="d-flex flex-wrap gap-2 align-items-end">
        <div style={{ minWidth: 260 }}>
          <label className="form-label">Agregar alumno a esta clase</label>
          <select value={alumnoId} onChange={e => setAlumnoId(e.target.value)} style={{ height: 32, padding: '4px 8px', fontSize: 13.5 }}>
            <option value="">-- Elegir --</option>
            {alumnos.map(a => (
              <option key={a.id} value={a.id}>{a?.Usuario?.nombre || '(sin nombre)'}</option>
            ))}
          </select>
        </div>
        <button className="btn btn-success" onClick={() => onAdd(alumnoId, clear)}>
          Agregar
        </button>
        <span className="small-muted ms-2">
          {clase.sin_limite ? 'Cupo: sin límite' : `Cupo: ${(clase.cupo_usado ?? clase.reservados ?? 0)}/${clase.cupo_max ?? '—'}`}
        </span>
      </div>
    </div>
  )
}
