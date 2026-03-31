// src/pages/alumno/AsistenciasAlumno.jsx
import React, { useEffect, useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { api } from '../../api/client';

export default function AsistenciasAlumno() {
  const { me } = useOutletContext() || {};
  const [items, setItems] = useState([]);
  const [q, setQ] = useState('');
  const [soloHoy, setSoloHoy] = useState(false);
  const [loading, setLoading] = useState(true);
  const hoyStr = new Date().toISOString().slice(0,10);

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const rs = await api.get('/asistencias/mias');
        setItems(Array.isArray(rs) ? rs : []);
      } catch {
        setItems([]);
      } finally { setLoading(false); }
    })();
  }, [me?.id]);

  const filtered = useMemo(() => {
    const t = (q || '').toLowerCase();
    return (items || [])
      .filter(a => {
        if (soloHoy) {
          const d = (a.fecha || a.created_at || '').slice(0,10);
          if (d !== hoyStr) return false;
        }
        return !t || (a?.nota || '').toLowerCase().includes(t);
      })
      .sort((a,b)=> new Date(b.fecha||b.created_at) - new Date(a.fecha||a.created_at));
  }, [items, q, soloHoy, hoyStr]);

  const sPill = (ok) => ({
    display:'inline-block', padding:'2px 8px', borderRadius:999, fontSize:12,
    border:'1px solid', borderColor: ok ? 'rgba(34,197,94,.45)' : 'rgba(239,68,68,.45)',
    color: ok ? '#16a34a' : '#ef4444', background: ok ? 'rgba(34,197,94,.12)' : 'rgba(239,68,68,.12)'
  });

  return (
    <div className="card">
      <div className="card-header" style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
        <strong>Mis asistencias</strong>
        <div className="d-flex align-items-center gap-2">
          <label className="switch" title="Sólo hoy">
            <input type="checkbox" checked={soloHoy} onChange={e=>setSoloHoy(e.target.checked)} />
            <span className="track"><span className="dot"/></span>
            <span className="ms-2 d-none d-md-inline">Sólo hoy</span>
          </label>
          <input className="form-control" placeholder="Buscar por nota…" value={q} onChange={e=>setQ(e.target.value)} style={{ width: 260 }}/>
          <span className="badge-soft">{filtered.length} registro{filtered.length!==1?'s':''}</span>
        </div>
      </div>

      <div className="card-body">
        <div className="table-responsive" style={{ overflowX:'hidden' }}>
          <table className="table mb-0">
            <thead>
              <tr><th>Fecha</th><th>Estado</th><th>Nota</th></tr>
            </thead>
            <tbody>
              {loading && <tr><td colSpan={3} className="small-muted">Cargando…</td></tr>}
              {!loading && filtered.length===0 && <tr><td colSpan={3} className="small-muted">Sin datos</td></tr>}
              {filtered.map(a => {
                const ok = (a.presente ?? a.asistio ?? true);
                return (
                  <tr key={a.id}>
                    <td>{new Date(a.fecha || a.created_at).toLocaleString()}</td>
                    <td><span style={sPill(ok)}>{ok ? 'Presente' : 'Ausente'}</span></td>
                    <td className="text-truncate">{a.nota || '—'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
