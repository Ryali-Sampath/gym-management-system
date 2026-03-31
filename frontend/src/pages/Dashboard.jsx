// src/pages/Dashboard.jsx
import React, { useEffect, useMemo, useState } from 'react'
import { api } from '../api/client'
import { Line } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend, Filler
} from 'chart.js'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend, Filler)

export default function Dashboard() {
  const [alumnos, setAlumnos]   = useState([])
  const [membresias, setMembresias] = useState([])
  const [pagos, setPagos]       = useState([])

  // Turnos (opcional)
  const [reservas, setReservas] = useState([])
  const [clases, setClases]     = useState([])
  const [showTurnos, setShowTurnos] = useState(() => {
    const s = localStorage.getItem('dash_show_turnos'); return s === null ? true : s === '1'
  })

  const [loading, setLoading] = useState(true)
  const [err, setErr] = useState('')

  const enableTurnos = (import.meta.env.VITE_ENABLE_TURNOS ?? '0') !== '0'

  useEffect(() => {
    const safeGet = async (u) => { try { return await api.get(u) } catch { return null } }

    (async () => {
      try {
        setLoading(true)
        const [A, M, P] = await Promise.allSettled([
          api.get('/alumnos'), api.get('/membresias'), api.get('/pagos')
        ])
        if (A.status === 'fulfilled') setAlumnos(A.value || [])
        if (M.status === 'fulfilled') setMembresias(M.value || [])
        if (P.status === 'fulfilled') setPagos(P.value || [])

        if (enableTurnos) {
          const R = await safeGet('/turnos') || await safeGet('/reservas')
          const C = await safeGet('/turnos/clases') || await safeGet('/clases')
          if (R) setReservas(R)
          if (C) setClases(C)
        }
      } catch (e) {
        setErr(e.message)
      } finally {
        setLoading(false)
      }
    })()
  }, [enableTurnos])

  // ===== Fechas
  const now = new Date()
  const y = now.getFullYear()
  const m = now.getMonth()
  const firstOfMonth = new Date(y, m, 1)

  // ===== KPIs
  const ingresosMes = useMemo(() =>
    pagos
      .filter(p => new Date(p.fecha || p.created_at || p.createdAt) >= firstOfMonth)
      .reduce((a, p) => a + Number(p.monto || p.importe || 0), 0)
  , [pagos])

  const activas = useMemo(() => {
    const hoy = new Date()
    return (membresias || []).filter(mb => {
      const ini = new Date(mb.fecha_inicio || mb.inicio || mb.created_at)
      const fin = new Date(mb.fecha_fin || mb.fin || mb.vigencia_hasta || ini)
      return ini <= hoy && hoy <= fin && (mb.estado ? mb.estado !== 'INACTIVA' : true)
    })
  }, [membresias])

  // Morosos: último pago hace > 30 días
  const morosos = useMemo(() => {
    const cutoff = new Date(); cutoff.setDate(cutoff.getDate() - 30)
    const lastByAlumno = new Map()
    pagos.forEach(p => {
      const aid = p.alumno_id || p.Alumno?.id
      const d = new Date(p.fecha || p.created_at)
      if (!aid) return
      if (!lastByAlumno.has(aid) || d > lastByAlumno.get(aid)) lastByAlumno.set(aid, d)
    })
    return alumnos.map(a => {
      const last = lastByAlumno.get(a.id)
      const days = last ? Math.floor((now - last) / 86400000) : null
      const due = !last || last < cutoff
      return due ? { alumno: a, last, days } : null
    })
    .filter(Boolean)
    .sort((x, y) => (y.days || 999) - (x.days || 999))
  }, [alumnos, pagos])

  // Serie últimos 30 días
  const serie30 = useMemo(() => {
    const out = []
    for (let i = 29; i >= 0; i--) {
      const d0 = new Date(y, m, now.getDate() - i)
      const d1 = new Date(d0); d1.setDate(d1.getDate() + 1)
      const lbl = d0.toLocaleDateString(undefined, { day: '2-digit' })
      const sum = pagos
        .filter(p => {
          const d = new Date(p.fecha || p.created_at); return d >= d0 && d < d1
        })
        .reduce((a, p) => a + Number(p.monto || p.importe || 0), 0)
      out.push({ label: lbl, sum })
    }
    return out
  }, [pagos])

  // Turnos de hoy (si existen)
  const turnosHoy = useMemo(() => {
    if (!enableTurnos || (!reservas?.length && !clases?.length)) return []
    const start = new Date(now); start.setHours(0, 0, 0, 0)
    const end   = new Date(now); end.setHours(23, 59, 59, 999)
    const byId  = new Map(clases.map(c => [c.id, c]))
    return (reservas || [])
      .map(r => {
        const when = new Date(r.fecha || r.hora || r.created_at || 0)
        const c = byId.get(r.clase_id) || r.Clase
        const alumno = r.Alumno?.Usuario?.nombre || r.alumno?.nombre
        return { when, alumno, clase: c?.nombre || r.clase?.nombre, cupo: c?.cupo }
      })
      .filter(x => x.when >= start && x.when <= end)
      .sort((a, b) => a.when - b.when)
      .slice(0, 8)
  }, [reservas, clases, enableTurnos])

  const onToggleTurnos = (checked) => {
    setShowTurnos(checked)
    localStorage.setItem('dash_show_turnos', checked ? '1' : '0')
  }

  if (loading) return <div className="card"><div className="card-body small-muted">Cargando dashboard…</div></div>
  if (err)      return <div className="card"><div className="card-body text-danger">Error: {err}</div></div>

  // ===== toque visual para las cards KPI
  const Stat = ({ icon, label, value, chip }) => (
    <div className="card stat" style={{ borderRadius: 16, overflow: 'hidden' }}>
      <div className="stat-top" style={{ alignItems: 'center' }}>
        <div
          className="stat-icon"
          style={{
            background: 'linear-gradient(135deg, rgba(16,185,129,.18), rgba(16,185,129,.08))',
            border: '1px solid rgba(16,185,129,.25)',
            width: 40, height: 40, borderRadius: 12, display: 'grid', placeItems: 'center', fontSize: 20
          }}
        >
          {icon}
        </div>
        {chip && <span className="badge-soft">{chip}</span>}
      </div>
      <div className="stat-value" style={{ letterSpacing: .3 }}>{value}</div>
      <div className="stat-label">{label}</div>
    </div>
  )

  return (
    <div className="container-fluid" style={{ padding: '4px 2px 16px' }}>
      {/* KPIs */}
      <div className="stat-grid" style={{ gridTemplateColumns: 'repeat(3, minmax(0,1fr))' }}>
        <Stat icon="📆" chip="Mes"         value={`$${ingresosMes.toLocaleString()}`} label="Recaudado en el mes" />
        <Stat icon="🏋️" chip="Activas"     value={activas.length}                      label="Membresías activas" />
        <Stat icon="⏰" chip="Deuda > 30 d" value={morosos.length}                      label="Alumnos con pago vencido" />
      </div>

      {/* Línea + pendientes */}
      <div className="panel-grid" style={{ marginTop: 12 }}>
        <div className="card" style={{ borderRadius: 16 }}>
          <div className="card-header" style={{ display:'flex', alignItems:'center', gap:8 }}>
            <span style={{ fontSize:18 }}>📈</span>
            <strong>Ingresos últimos 30 días</strong>
          </div>
          <div style={{ height: 210, padding: '8px 6px' }}>
            <Line
              data={{
                labels: serie30.map(x => x.label),
                datasets: [{
                  label: 'Ingresos (ARS)',
                  data: serie30.map(x => x.sum),
                  tension: .35,
                  borderColor: '#16a34a',
                  backgroundColor: (context) => {
                    const { ctx, chartArea } = context.chart
                    if (!chartArea) return 'rgba(22,163,74,.12)'
                    const g = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom)
                    g.addColorStop(0, 'rgba(22,163,74,.25)')
                    g.addColorStop(.9, 'rgba(22,163,74,0)')
                    return g
                  },
                  borderWidth: 2,
                  pointRadius: 0,
                  fill: true
                }]
              }}
              options={{
                responsive: true, maintainAspectRatio: false,
                plugins: {
                  legend: { display: false },
                  tooltip: {
                    mode: 'index', intersect: false,
                    callbacks: { label: (ctx) => ` $${Number(ctx.parsed.y || 0).toLocaleString()}` }
                  }
                },
                scales: {
                  y: {
                    beginAtZero: true,
                    suggestedMax: 600000,
                    ticks: {
                      stepSize: 100000,
                      callback: (v) => `$${Number(v).toLocaleString()}`,
                      color: '#6b7280'
                    },
                    grid: { color: 'rgba(0,0,0,.06)' }
                  },
                  x: {
                    ticks: { color: '#6b7280', maxTicksLimit: 10 },
                    grid: { display: false }
                  }
                }
              }}
            />
          </div>
        </div>

        <div className="card" style={{ borderRadius: 16 }}>
          <div className="card-header" style={{ display:'flex', alignItems:'center', gap:8 }}>
            <span style={{ fontSize:18 }}>💳</span>
            <strong>Pendientes de pago</strong>
            <span className="badge-soft">Deuda &gt; 30 días</span>
          </div>
          <div className="table-responsive" style={{ maxHeight: 200, overflow: 'auto' }}>
            <table className="table mb-0">
              <thead><tr><th>Alumno</th><th>Último pago</th><th>Días</th></tr></thead>
              <tbody>
                {morosos.slice(0, 20).map(({ alumno, last, days }) => (
                  <tr key={alumno.id}>
                    <td>{alumno?.Usuario?.nombre || alumno?.nombre || '-'}</td>
                    <td>{last ? new Date(last).toLocaleDateString() : '—'}</td>
                    <td style={{ color: days && days > 60 ? '#b91c1c' : '#b45309' }}>{days ?? 'sin datos'}</td>
                  </tr>
                ))}
                {morosos.length === 0 && <tr><td colSpan={3} className="small-muted">Sin pendientes</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Movimientos */}
      <div className="card" style={{ marginTop: 12, borderRadius: 16 }}>
        <div className="card-header" style={{ display:'flex', alignItems:'center', gap:8 }}>
          <span style={{ fontSize:18 }}>🧾</span>
          <strong>Movimientos recientes</strong>
          <span className="badge-soft">Últimos 8</span>
        </div>
        <div className="table-responsive">
          <table className="table mb-0">
            <thead><tr><th>Fecha</th><th>Alumno</th><th>Monto</th><th>Detalle</th></tr></thead>
            <tbody>
              {[...pagos]
                .sort((a, b) => new Date(b.fecha || b.created_at) - new Date(a.fecha || a.created_at))
                .slice(0, 8)
                .map(p => (
                  <tr key={p.id}>
                    <td>{new Date(p.fecha || p.created_at).toLocaleString()}</td>
                    <td>{p.Alumno?.Usuario?.nombre || '-'}</td>
                    <td>${Number(p.monto || p.importe || 0).toLocaleString()}</td>
                    <td>{p.Membresia?.Plan?.nombre || p.concepto || '-'}</td>
                  </tr>
                ))}
              {pagos.length === 0 && <tr><td colSpan={4} className="small-muted">Aún no hay pagos registrados</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {/* Turnos (toggle) */}
      <div className="card" style={{ marginTop: 12, borderRadius: 16 }}>
        <div className="card-header" style={{ display:'flex', alignItems:'center', gap:8 }}>
          <span style={{ fontSize:18 }}>📅</span>
          <strong>Turnos de hoy</strong>
          <label className="switch" title="Mostrar/Ocultar turnos" style={{ marginLeft:'auto' }}>
            <input type="checkbox" checked={showTurnos} onChange={e => onToggleTurnos(e.target.checked)} />
            <span className="track"><span className="dot" /></span>
          </label>
        </div>
        {showTurnos ? (
          <div className="table-responsive">
            <table className="table mb-0">
              <thead><tr><th>Hora</th><th>Clase</th><th>Alumno</th><th>Cupo</th></tr></thead>
              <tbody>
                {turnosHoy.map((t, i) => (
                  <tr key={`${t.clase || 'c'}-${t.alumno || 'a'}-${t.when?.toString() || i}`}>
                    <td>{t.when ? new Date(t.when).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '-'}</td>
                    <td>{t.clase || '-'}</td>
                    <td>{t.alumno || '-'}</td>
                    <td>{t.cupo ?? '-'}</td>
                  </tr>
                ))}
                {turnosHoy.length === 0 && <tr><td colSpan={4} className="small-muted">No hay turnos para hoy</td></tr>}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="card-body small-muted">Widget oculto para este gimnasio.</div>
        )}
      </div>
    </div>
  )
}
