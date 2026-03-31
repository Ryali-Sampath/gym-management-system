import React, { useEffect, useState } from 'react';
import { api } from '../api/client';

const DIAS = ['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'];

export default function RutinaEditorPorDia({ rutinaId }) {
  const [porDia, setPorDia] = useState(() =>
    Object.fromEntries(DIAS.map(d => [d, []]))
  );
  const [diaSel, setDiaSel] = useState(DIAS[0]);
  const [form, setForm] = useState({ ejercicio:'', series:'', reps:'', peso:'', descanso:'', notas:'' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        setLoading(true);
        const dets = await api.get(`/rutinas/${rutinaId}/detalles`);
        const map = Object.fromEntries(DIAS.map(d => [d, []]));
        for (const d of dets) {
          const k = d.dia || 'Lunes';
          if (!map[k]) map[k] = [];
          map[k].push({
            id: d.id,
            ejercicio: d.ejercicio || '',
            series: d.series || '',
            reps: d.repeticiones ?? d.reps ?? '',
            peso: d.peso || '',
            descanso: d.descanso || '',
            notas: d.notas || '',
            orden: d.orden || null,
          });
        }
        for (const k of Object.keys(map)) {
          map[k].sort((a,b) => (a.orden ?? 999) - (b.orden ?? 999));
        }
        if (mounted) setPorDia(map);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, [rutinaId]);

  const onAdd = () => {
    if (!form.ejercicio.trim()) return alert('Indicá el ejercicio');
    setPorDia(prev => ({
      ...prev,
      [diaSel]: [...prev[diaSel], { ...form }]
    }));
    setForm({ ejercicio:'', series:'', reps:'', peso:'', descanso:'', notas:'' });
  };

  const onRemove = (k, idx) => {
    setPorDia(prev => {
      const copy = { ...prev };
      copy[k] = copy[k].filter((_,i) => i !== idx);
      return copy;
    });
  };

  const onSaveAll = async () => {
    try {
      // el backend acepta reps o repeticiones
      const payload = {
        porDia: Object.fromEntries(
          Object.entries(porDia).map(([k, arr]) => [
            k,
            arr.map(x => ({ ...x, repeticiones: x.reps ?? x.repeticiones })),
          ])
        ),
        reemplazar: true,
      };
      await api.post(`/rutinas/${rutinaId}/detalles/bulk`, payload);
      alert('Guardado');
    } catch (e) {
      alert(e.message || 'No se pudo guardar');
    }
  };

  return (
    <div className="card mt-3">
      <div className="card-header d-flex align-items-center justify-content-between">
        <strong>Detalle de rutina (por día)</strong>
        <button className="btn btn-success" onClick={onSaveAll}>Guardar todo</button>
      </div>

      <div className="card-body">
        <div className="row g-2 align-items-end mb-3">
          <div className="col-12 col-md-2">
            <label className="form-label">Día</label>
            <select className="form-select" value={diaSel} onChange={e=>setDiaSel(e.target.value)}>
              {DIAS.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <div className="col-12 col-md-3">
            <label className="form-label">Ejercicio</label>
            <input className="form-control" value={form.ejercicio}
              onChange={e=>setForm({...form, ejercicio:e.target.value})} placeholder="ej: Sentadilla" />
          </div>
          <div className="col-6 col-md-1">
            <label className="form-label">Series</label>
            <input className="form-control" value={form.series}
              onChange={e=>setForm({...form, series:e.target.value})} />
          </div>
          <div className="col-6 col-md-1">
            <label className="form-label">Reps</label>
            <input className="form-control" value={form.reps}
              onChange={e=>setForm({...form, reps:e.target.value})} />
          </div>
          <div className="col-6 col-md-2">
            <label className="form-label">Peso</label>
            <input className="form-control" value={form.peso}
              onChange={e=>setForm({...form, peso:e.target.value})} placeholder="ej: 10kg" />
          </div>
          <div className="col-6 col-md-2">
            <label className="form-label">Descanso</label>
            <input className="form-control" value={form.descanso}
              onChange={e=>setForm({...form, descanso:e.target.value})} placeholder="ej: 90s" />
          </div>
          <div className="col-12">
            <label className="form-label">Notas</label>
            <input className="form-control" value={form.notas}
              onChange={e=>setForm({...form, notas:e.target.value})} placeholder="tempo, técnica, etc." />
          </div>
          <div className="col-12 mt-2">
            <button className="btn btn-primary" onClick={onAdd}>Agregar</button>
          </div>
        </div>

        {['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'].map(dia => (
          <div key={dia} className="mb-4">
            <h6 className="mb-2">{dia}</h6>
            {porDia[dia].length === 0 ? (
              <div className="small-muted">Sin ejercicios</div>
            ) : (
              <div className="table-responsive">
                <table className="table table-sm">
                  <thead>
                    <tr>
                      <th>#</th><th>Ejercicio</th><th>Series</th><th>Reps</th><th>Peso</th><th>Descanso</th><th>Notas</th><th style={{width:90}}></th>
                    </tr>
                  </thead>
                  <tbody>
                    {porDia[dia].map((it, idx) => (
                      <tr key={idx}>
                        <td>{idx+1}</td>
                        <td>{it.ejercicio}</td>
                        <td>{it.series || '—'}</td>
                        <td>{it.reps || '—'}</td>
                        <td>{it.peso || '—'}</td>
                        <td>{it.descanso || '—'}</td>
                        <td>{it.notas || '—'}</td>
                        <td>
                          <button className="btn btn-outline-danger btn-sm" onClick={()=>onRemove(dia, idx)}>Quitar</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ))}

        {loading && <div className="small-muted">Cargando…</div>}
      </div>
    </div>
  );
}
