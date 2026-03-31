// frontend/src/pages/alumno/MiRutina.jsx
import React, { useEffect, useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { api } from '../../api/client';

const DIAS = ['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'];

export default function MiRutina() {
  const { me } = useOutletContext() || {};
  const alumnoId = me?.Alumno?.id || me?.alumno_id || me?.alumno?.id || '';

  const [rutinas, setRutinas] = useState([]);
  const [sel, setSel] = useState(null);
  const [err, setErr] = useState('');
  const [cargandoLista, setCargandoLista] = useState(false);
  const [cargandoDetalle, setCargandoDetalle] = useState(false);

  // progreso: {detalleId:{peso,repeticiones,fecha}}
  const [prog, setProg] = useState({});
  const [openRow, setOpenRow] = useState(null); // detalleId abierto para registrar

  // estilos compactos
  const s = {
    table: { fontSize: 14, lineHeight: 1.2 },
    th: { padding: '6px 8px', whiteSpace:'nowrap' },
    td: { padding: '6px 8px', verticalAlign:'middle' },
    badge: { padding:'2px 8px', borderRadius: 12, fontSize: 12, background:'rgba(16,185,129,.10)', border:'1px solid rgba(16,185,129,.35)', color:'#0f766e' },
    dayHead: { display:'flex', alignItems:'center', gap:8, padding:'6px 8px', background:'var(--bg-2, #f6f8fb)', borderRadius:10, margin:'10px 0 6px' },
    smallInput: { height:30, padding:'4px 6px', fontSize:13 },
    inlineForm: { background:'rgba(0,0,0,.03)', borderRadius:10, padding:'6px 8px' },
    btn: { height:30, padding:'4px 10px', fontSize:13, lineHeight:1.1 }
  };

  // -------- data --------
  useEffect(() => {
    (async () => {
      try {
        if (!alumnoId) { setErr('No se encontró tu perfil de alumno.'); return; }
        setCargandoLista(true);
        const rs = await api.get(`/rutinas?alumno_id=${alumnoId}`);
        const lista = Array.isArray(rs) ? rs : [];
        setRutinas(lista);
        setErr('');

        if (lista.length > 0) await verRutina(lista[0]); else setSel(null);
      } catch (e) {
        setErr(e?.message || 'No se pudo cargar tu rutina');
      } finally {
        setCargandoLista(false);
      }
    })();
  }, [alumnoId]);

  const verRutina = async (r) => {
    try {
      setCargandoDetalle(true);
      const full = await api.get(`/rutinas/${r.id}`);
      setSel(full || r);
      setOpenRow(null);
    } catch {
      setSel(r);
    } finally {
      setCargandoDetalle(false);
    }
  };

  const detalles = useMemo(() => {
    if (!sel) return [];
    const d = sel.Detalles || sel.detalles || [];
    return Array.isArray(d) ? d : [];
  }, [sel]);

  // agrupar por día en el orden DIAS
  const porDia = useMemo(() => {
    const g = Object.fromEntries(DIAS.map(d => [d, []]));
    for (const d of detalles) {
      const key = DIAS.find(x => x.toLowerCase() === String(d.dia||'').toLowerCase()) || 'Lunes';
      g[key].push(d);
    }
    for (const k of DIAS) g[k].sort((a,b) => (a.orden??999)-(b.orden??999) || String(a.id).localeCompare(String(b.id)));
    return g;
  }, [detalles]);

  const saveProgreso = async (detalleId) => {
    try {
      const p = prog[detalleId] || {};
      const payload = {
        detalle_id: detalleId,
        fecha: p.fecha || new Date().toISOString().slice(0, 10),
        peso: p.peso || '',
        repeticiones: p.repeticiones || '',
      };
      try { await api.post('/progresos', payload); } catch {}
      setProg(prev => ({ ...prev, [detalleId]: { peso: '', repeticiones: '', fecha: payload.fecha } }));
      setOpenRow(null);
      alert('Progreso guardado');
    } catch (e) {
      alert(e?.message || 'No se pudo guardar el progreso');
    }
  };

  return (
    <div className="card">
      <div className="card-header d-flex align-items-center gap-2">
        <strong>Mi rutina</strong>
        {sel && <span style={s.badge}>{(sel.nombre || '').trim() || '—'}</span>}
      </div>

      <div className="card-body">
        {err && <div className="text-danger mb-2">{err}</div>}
        {cargandoLista && <div className="small-muted">Cargando rutinas…</div>}

        {rutinas.length === 0 && !cargandoLista && (
          <div className="small-muted">Aún no tenés una rutina asignada.</div>
        )}

        {/* lista de rutinas del alumno */}
        <div className="list" style={{ marginBottom: 12 }}>
          {rutinas.map(r => (
            <div key={r.id} className="list-item"
                 style={ sel?.id === r.id ? { background: 'rgba(34,197,94,.08)' } : undefined }>
              <div className="fw-bold">{r.nombre}</div>
              <div className="small-muted">{(r.objetivo || '—') + ' • ' + (r.tipo || '')}</div>
              <div style={{ marginTop: 6 }}>
                <button className="btn btn-outline" style={s.btn} onClick={() => verRutina(r)}>Ver</button>
              </div>
            </div>
          ))}
        </div>

        {sel && (
          <>
            {cargandoDetalle && <div className="small-muted">Cargando ejercicios…</div>}

            {DIAS.map(dia => (
              <div key={dia} style={{ marginBottom: 12 }}>
                <div style={s.dayHead}>
                  <span style={{ fontWeight:700 }}>{dia}</span>
                  <span className="small-muted">{
                    porDia[dia]?.length ? `${porDia[dia].length} ejercicio${porDia[dia].length!==1?'s':''}` : '—'
                  }</span>
                </div>

                {(!porDia[dia] || porDia[dia].length === 0) ? (
                  <div className="small-muted" style={{ paddingLeft: 8 }}>Sin ejercicios</div>
                ) : (
                  <div className="table-responsive">
                    <table className="table mb-2" style={s.table}>
                      <thead>
                        <tr>
                          <th style={s.th}>Ejercicio</th>
                          <th style={s.th}>Series × Reps</th>
                          <th style={s.th}>Peso obj.</th>
                          <th style={s.th}>Descanso</th>
                          <th style={s.th}>Notas</th>
                          <th style={{...s.th, width:120}}></th>
                        </tr>
                      </thead>
                      <tbody>
                        {porDia[dia].map(d => {
                          const p = prog[d.id] || {};
                          const isOpen = openRow === d.id;
                          return (
                            <React.Fragment key={d.id}>
                              <tr>
                                <td style={s.td}>{d.ejercicio || d.Ejercicio?.nombre || '—'}</td>
                                <td style={s.td}>{(d.series ?? '—')}{(d.reps ?? d.repeticiones) ? ` × ${d.reps ?? d.repeticiones}` : ''}</td>
                                <td style={s.td}>{d.peso ?? '—'}</td>
                                <td style={s.td}>{d.descanso ?? '—'}</td>
                                <td style={{...s.td, maxWidth:280}} className="text-truncate" title={d.notas || ''}>
                                  {d.notas || '—'}
                                </td>
                                <td style={s.td} className="text-end">
                                  <button
                                    className="btn btn-outline"
                                    style={s.btn}
                                    onClick={() => setOpenRow(isOpen ? null : d.id)}
                                  >
                                    {isOpen ? 'Cerrar' : 'Registrar'}
                                  </button>
                                </td>
                              </tr>

                              {isOpen && (
                                <tr>
                                  <td colSpan={6} style={s.td}>
                                    <div style={s.inlineForm}>
                                      <div className="row g-2 align-items-center">
                                        <div className="col-12 col-sm-3 col-md-2">
                                          <input
                                            placeholder="Peso"
                                            className="form-control"
                                            style={s.smallInput}
                                            value={p.peso || ''}
                                            onChange={e=>setProg(prev=>({ ...prev, [d.id]: { ...prev[d.id], peso: e.target.value }}))}
                                          />
                                        </div>
                                        <div className="col-12 col-sm-3 col-md-2">
                                          <input
                                            placeholder="Reps"
                                            className="form-control"
                                            style={s.smallInput}
                                            value={p.repeticiones || ''}
                                            onChange={e=>setProg(prev=>({ ...prev, [d.id]: { ...prev[d.id], repeticiones: e.target.value }}))}
                                          />
                                        </div>
                                        <div className="col-12 col-sm-4 col-md-3">
                                          <input
                                            type="date"
                                            className="form-control"
                                            style={s.smallInput}
                                            value={(p.fecha || '').slice(0,10)}
                                            onChange={e=>setProg(prev=>({ ...prev, [d.id]: { ...prev[d.id], fecha: e.target.value }}))}
                                          />
                                        </div>
                                        <div className="col-12 col-sm-2 col-md-2">
                                          <button
                                            className="btn btn-success w-100"
                                            style={s.btn}
                                            onClick={()=>saveProgreso(d.id)}
                                          >
                                            Guardar
                                          </button>
                                        </div>
                                      </div>
                                    </div>
                                  </td>
                                </tr>
                              )}
                            </React.Fragment>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
}
