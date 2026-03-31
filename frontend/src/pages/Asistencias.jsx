// src/pages/Asistencias.jsx
import React, { useEffect, useMemo, useState } from 'react'
import { api } from '../api/client'

export default function Asistencias() {
  // ------ data ------
  const [alumnos, setAlumnos] = useState([])
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [err, setErr] = useState('')

  // ------ filtros ------
  const [q, setQ] = useState('')
  const [soloHoy, setSoloHoy] = useState(true)

  // ------ form ------
  const emptyForm = {
    alumno_id: '',
    fecha: new Date().toISOString().slice(0, 16), // datetime-local
    presente: true,
    nota: ''
  }
  const [form, setForm] = useState(emptyForm)

  // ------ helpers ------
  const safeGet = async (u) => { try { return await api.get(u) } catch { return null } }
  const hoyStr = new Date().toISOString().slice(0, 10)

  // ------ load ------
  const loadAll = async () => {
    try{
      setLoading(true)
      const [A, R] = await Promise.all([ safeGet('/alumnos'), safeGet('/asistencias') ])
      setAlumnos(Array.isArray(A) ? A : [])
      setItems(Array.isArray(R) ? R : [])
      setErr('')
    }catch(e){
      setErr(e.message || 'No se pudo cargar asistencias')
    }finally{
      setLoading(false)
    }
  }
  useEffect(()=>{ loadAll() }, [])

  // ------ derivados ------
  const filtered = useMemo(() => {
    const term = (q || '').toLowerCase()
    return (items || [])
      .filter(a => {
        const fechaStr = (a.fecha || '').slice(0,10)
        if (soloHoy && fechaStr !== hoyStr) return false
        if (!term) return true
        const n = a?.Alumno?.Usuario?.nombre?.toLowerCase() || ''
        const nota = (a?.nota || '').toLowerCase()
        return n.includes(term) || nota.includes(term)
      })
      .sort((a,b)=> new Date(b.fecha) - new Date(a.fecha))
  }, [items, q, soloHoy])

  // resumen de hoy
  const presentesHoy = useMemo(() => {
    const set = new Set(
      items
        .filter(a => (a.fecha || '').slice(0,10) === hoyStr && !!a.presente)
        .map(a => a.alumno_id || a?.Alumno?.id)
    )
    return set.size
  }, [items])
  const totalAlumnos = alumnos.length
  const ausentesHoy = totalAlumnos ? Math.max(0, totalAlumnos - presentesHoy) : 0

  // ------ acciones ------
  const save = async (e) => {
    e.preventDefault()
    if (!form.alumno_id) return alert('Elegí un alumno')
    try{
      await api.post('/asistencias', {
        alumno_id: form.alumno_id,
        fecha: form.fecha || new Date().toISOString(),
        presente: !!form.presente,
        nota: form.nota || ''
      })
      setForm({ ...emptyForm, fecha: new Date().toISOString().slice(0,16) })
      await loadAll()
    }catch(e){
      alert(e.message || 'No se pudo registrar')
    }
  }

  const togglePresente = async (a) => {
    try{
      const id = a.id
      const nuevo = !a.presente
      try { await api.put(`/asistencias/${id}`, { presente: nuevo }) }
      catch {
        await (api.patch ? api.patch(`/asistencias/${id}`, { presente: nuevo }) : api.put(`/asistencias/${id}`, { presente: nuevo }))
      }
      await loadAll()
    }catch(e){
      alert(e.message || 'No se pudo actualizar')
    }
  }

  const onDelete = async (a) => {
    if (!confirm('¿Eliminar el registro de asistencia?')) return
    try{
      await api.del(`/asistencias/${a.id}`)
      await loadAll()
    }catch(e){
      alert(e.message || 'No se pudo eliminar')
    }
  }

  // ------ estilos (altura + scroll interno + sticky head) ------
  const s = {
    listCard: {
      minHeight: 'calc(100vh - 220px)',
      display: 'flex',
      flexDirection: 'column',
      borderRadius: 16,
      overflow: 'hidden'
    },
    scrollBox: {
      flex: 1,
      overflowY: 'auto',
      overflowX: 'hidden'
    },
    stickyHead: {
      position: 'sticky',
      top: 0,
      zIndex: 2,
      background: 'var(--card, #ffffff)',
      boxShadow: '0 1px 0 rgba(0,0,0,0.06)'
    },
    pill: (ok) => ({
      display:'inline-block',
      padding:'2px 10px',
      borderRadius:999,
      fontSize:12,
      fontWeight:700,
      border:'1px solid',
      borderColor: ok ? 'rgba(34,197,94,.45)' : 'rgba(239,68,68,.45)',
      color:      ok ? '#22c55e'         : '#f43f5e',
      background: ok ? 'rgba(34,197,94,.12)' : 'rgba(239,68,68,.12)'
    }),
    badge: { padding:'2px 10px', borderRadius:999, fontSize:12, background:'rgba(16,185,129,.10)', border:'1px solid rgba(16,185,129,.35)', color:'#0f766e' }
  }

  return (
    <div className="container-fluid page-compact" style={{ padding:'6px 10px 14px' }}>
      {/* ===== Formulario arriba ===== */}
      <div className="card" style={{ marginBottom: 12, borderRadius:16, overflow:'hidden' }}>
        <div className="card-header" style={{ display:'flex', alignItems:'center', gap:8 }}>
          <span style={{ fontSize:18 }}>🧍‍♂️</span>
          <strong>Registrar asistencia</strong>
        </div>

        <form className="card-body" onSubmit={save}>
          <div className="row g-3">
            <div className="col-12 col-lg-4">
              <label className="form-label">Alumno</label>
              <select
                className="form-select"
                value={form.alumno_id}
                onChange={e => setForm({ ...form, alumno_id: e.target.value })}
              >
                <option value="">-- Elegir --</option>
                {alumnos.map(a => (
                  <option key={a.id} value={a.id}>{a?.Usuario?.nombre || '(sin nombre)'}</option>
                ))}
              </select>
            </div>

            <div className="col-12 col-lg-3">
              <label className="form-label">Fecha / hora</label>
              <input
                type="datetime-local"
                className="form-control"
                value={form.fecha}
                onChange={e=>setForm({ ...form, fecha: e.target.value })}
              />
            </div>

            <div className="col-12 col-lg-2 d-flex align-items-end">
              <label className="switch">
                <input
                  type="checkbox"
                  checked={form.presente}
                  onChange={e=>setForm({ ...form, presente: e.target.checked })}
                />
                <span className="track"><span className="dot" /></span>
                <span className="ms-2">{form.presente ? 'Presente' : 'Ausente'}</span>
              </label>
            </div>

            <div className="col-12 col-lg-3">
              <label className="form-label">Nota</label>
              <input
                className="form-control"
                placeholder="Observaciones (opcional)"
                value={form.nota}
                onChange={e=>setForm({ ...form, nota: e.target.value })}
              />
            </div>
          </div>

          <div className="d-flex gap-2 mt-3">
            <button className="btn btn-success">Registrar</button>
            <button
              type="button"
              className="btn btn-outline"
              onClick={()=>setForm({ ...emptyForm, fecha: new Date().toISOString().slice(0,16) })}
            >
              Limpiar
            </button>

            <div className="ms-auto d-none d-lg-flex gap-4 small-muted align-items-center">
              <div><strong>Presentes hoy:</strong> {presentesHoy}</div>
              <div><strong>Ausentes aprox:</strong> {ausentesHoy}</div>
              <div className="small-muted">{totalAlumnos} alumno(s) en total</div>
            </div>
          </div>
        </form>
      </div>

      {/* ===== Listado abajo ===== */}
      <div className="card" style={s.listCard}>
        <div className="card-header" style={{ display:'flex', alignItems:'center', gap:8 }}>
          <span style={{ fontSize:18 }}>🗓️</span>
          <div className="d-flex align-items-center justify-content-between w-100">
            <div style={{ fontWeight: 800 }}>Asistencias</div>

            <div className="d-flex align-items-center gap-2">
              <label className="switch" title="Mostrar sólo hoy">
                <input type="checkbox" checked={soloHoy} onChange={e=>setSoloHoy(e.target.checked)} />
                <span className="track"><span className="dot"/></span>
                <span className="ms-2 d-none d-md-inline">Sólo hoy</span>
              </label>

              <input
                className="form-control"
                placeholder="Buscar por alumno o nota…"
                value={q}
                onChange={e=>setQ(e.target.value)}
                style={{ width: 300 }}
              />

              <span style={s.badge}>
                {filtered.length} registro{filtered.length !== 1 ? 's' : ''}
              </span>
            </div>
          </div>
        </div>

        <div style={s.scrollBox}>
          <div className="table-responsive" style={{ overflowX:'hidden' }}>
            <table className="table mb-0">
              <thead style={s.stickyHead}>
                <tr>
                  <th>Fecha</th>
                  <th>Alumno</th>
                  <th>Estado</th>
                  <th>Nota</th>
                  <th style={{ width: 220 }}></th>
                </tr>
              </thead>
              <tbody>
                {err && <tr><td colSpan={5} className="text-danger">{err}</td></tr>}

                {!loading && filtered.length === 0 && (
                  <tr><td colSpan={5} className="small-muted">Sin datos</td></tr>
                )}

                {filtered.map(a => {
                  const ok = !!a.presente
                  return (
                    <tr key={a.id}>
                      <td>{a.fecha ? new Date(a.fecha).toLocaleString() : '—'}</td>
                      <td>{a?.Alumno?.Usuario?.nombre || '—'}</td>
                      <td><span style={s.pill(ok)}>{ok ? 'Presente' : 'Ausente'}</span></td>
                      <td className="text-truncate" title={a.nota || ''}>{a.nota || '—'}</td>
                      <td>
                        <div className="d-flex gap-2">
                          <button className="btn btn-outline-success" onClick={()=>togglePresente(a)}>
                            {ok ? 'Marcar ausente' : 'Marcar presente'}
                          </button>
                          <button className="btn danger" onClick={()=>onDelete(a)}>
                            Borrar
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}

                {loading && <tr><td colSpan={5} className="small-muted">Cargando…</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
