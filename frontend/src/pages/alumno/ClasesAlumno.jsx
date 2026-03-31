// frontend/src/pages/alumno/ClasesAlumno.jsx
import React, { useEffect, useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { api } from '../../api/client';

export default function ClasesAlumno() {
  const { me } = useOutletContext() || {};
  const alumnoId = me?.Alumno?.id || me?.alumno_id || me?.alumno?.id || '';

  const [clases, setClases] = useState([]);
  const [reservas, setReservas] = useState([]); // reservas del alumno
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);
  const [busyRow, setBusyRow] = useState(null);
  const [err, setErr] = useState('');

  // ---------- helpers ----------
  const fmt = (d) => { try { return new Date(d).toLocaleString(); } catch { return d; } };
  const isPast = (d) => { const x = new Date(d); return isFinite(+x) ? x.getTime() < Date.now() : false; };

  // Cupo: texto + flags
  const seats = (c) => {
    const reservados = Number(c?.reservados ?? 0);
    const max = c?.cupo_max ?? null;
    const sinLimite = !!c?.sin_limite;
    const left = sinLimite ? Infinity : Math.max((max ?? 0) - reservados, 0);
    return {
      text: sinLimite ? '∞' : `${reservados}/${max ?? '—'}`,
      left,
      full: !sinLimite && max != null && reservados >= max,
    };
  };

  async function loadAll() {
    try {
      setLoading(true);
      const [C, R] = await Promise.all([
        api.get('/clases'),
        api.get('/clases/mis-reservas'),
      ]);
      setClases(Array.isArray(C) ? C : []);
      setReservas(Array.isArray(R) ? R : []);
      setErr('');
    } catch (e) {
      setErr(e?.response?.data?.error || e.message || 'No se pudo cargar');
    } finally {
      setLoading(false);
      setBusyRow(null);
    }
  }

  useEffect(() => { if (alumnoId) loadAll(); }, [alumnoId]);

  // Solo reservas FUTURAS y no canceladas cuentan como “activas”
  const reservasFuturas = useMemo(() => {
    return (reservas || []).filter(r => {
      const fh = r?.Clase?.fecha_hora || r?.fecha_hora;
      const estado = String(r?.estado || '').toUpperCase();
      return !isPast(fh) && estado !== 'CANCELADA';
    });
  }, [reservas]);

  // Clases en las que tengo reserva FUTURA
  const mine = useMemo(() => new Set(reservasFuturas.map(r => r.clase_id || r?.Clase?.id)), [reservasFuturas]);

  // ¿tengo alguna reserva FUTURA activa?
  const hasActiva = reservasFuturas.length > 0;

  // Filtro de búsqueda
  const list = useMemo(() => {
    const t = (q || '').toLowerCase();
    return (clases || []).filter(c => {
      const nombre = (c?.nombre || '').toLowerCase();
      const fh = String(c?.fecha_hora || '').toLowerCase();
      return !t || nombre.includes(t) || fh.includes(t);
    });
  }, [clases, q]);

  const reservar = async (claseId) => {
    setBusyRow(claseId);
    try {
      await api.post(`/clases/${claseId}/reservar`);
      await loadAll();
      alert('Reserva creada');
    } catch (e) {
      const msg = e?.response?.data?.error || e.message || 'No se pudo reservar';
      alert(msg);
      setBusyRow(null);
    }
  };

  const cancelar = async (claseId) => {
    setBusyRow(claseId);
    try {
      await api.del(`/clases/${claseId}/reservar`);
      await loadAll();
      alert('Reserva cancelada');
    } catch (e) {
      const msg = e?.response?.data?.error || e.message || 'No se pudo cancelar';
      alert(msg);
      setBusyRow(null);
    }
  };

  // ---------- estilos compactos ----------
  const s = {
    btn: { height: 32, padding: '0 12px', fontSize: 13 },
    badge: { fontWeight: 800, padding: '2px 10px', borderRadius: 999 },
    searchWrap: { display: 'flex', alignItems: 'center', gap: 8 },
    headerRight: { display: 'flex', alignItems: 'center', gap: 10 },
  };

  return (
    <div className="card">
      <div className="card-header" style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
        <strong>Clases</strong>
        <div style={s.headerRight}>
          <div style={s.searchWrap}>
            <input
              className="form-control"
              placeholder="Buscar…"
              value={q}
              onChange={e=>setQ(e.target.value)}
              style={{ width: 260 }}
            />
            <span className="badge-soft">{list.length} registro{list.length!==1?'s':''}</span>
          </div>
        </div>
      </div>

      <div className="card-body">
        {err && <div className="text-danger">{err}</div>}

        <div className="table-responsive" style={{ overflowX:'hidden' }}>
          <table className="table mb-0">
            <thead>
              <tr><th>Clase</th><th>Fecha/Hora</th><th>Cupo</th><th style={{width:160}}></th></tr>
            </thead>
            <tbody>
              {loading && <tr><td colSpan={4} className="small-muted">Cargando…</td></tr>}
              {!loading && list.length===0 && <tr><td colSpan={4} className="small-muted">Sin datos</td></tr>}

              {list.map(c => {
                const { text, left, full } = seats(c);
                const reservado = mine.has(c.id);
                const pasada = isPast(c.fecha_hora);

                // Reglas de habilitación
                let canReserve = true;
                let reason = '';
                if (reservado) { canReserve = false; reason = 'Ya estás reservado en esta clase'; }
                else if (full && !c.sin_limite) { canReserve = false; reason = 'Sin cupo disponible'; }
                else if (hasActiva) { canReserve = false; reason = 'Ya tenés una reserva activa (cancelá para elegir otra)'; }
                else if (pasada) { canReserve = false; reason = 'La clase ya ocurrió'; }

                return (
                  <tr key={c.id}>
                    <td>{c.nombre || '—'}</td>
                    <td>{fmt(c.fecha_hora)}</td>
                    <td>
                      <span
                        className={`badge ${full && !c.sin_limite ? 'badge-soft-danger' : 'badge-soft-success'}`}
                        style={s.badge}
                        title={c.sin_limite ? 'Sin límite de cupos' : (left <= 2 ? 'Últimos lugares' : '')}
                      >
                        {text}
                      </span>
                    </td>
                    <td style={{ textAlign:'right' }}>
                      {reservado ? (
                        <button
                          className="btn danger"
                          style={s.btn}
                          disabled={busyRow === c.id}
                          title={pasada ? 'La clase ya pasó; igual podés cancelar para liberar tu cupo' : 'Cancelar mi reserva'}
                          onClick={() => cancelar(c.id)}
                        >
                          {busyRow === c.id ? '...' : 'Cancelar'}
                        </button>
                      ) : (
                        <button
                          className="btn btn-success"
                          style={s.btn}
                          disabled={!canReserve || busyRow === c.id}
                          title={!canReserve ? reason : 'Reservar mi lugar'}
                          onClick={() => reservar(c.id)}
                        >
                          {busyRow === c.id ? '...' : 'Reservar'}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {hasActiva && (
          <div className="small-muted mt-2">
            Tip: ya tenés una reserva activa. Cancelala para poder elegir otra clase.
          </div>
        )}
      </div>
    </div>
  );
}
