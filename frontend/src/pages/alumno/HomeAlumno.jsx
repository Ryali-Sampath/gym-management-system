// src/pages/alumno/HomeAlumno.jsx
import React, { useEffect, useMemo, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { api } from '../../api/client';

export default function HomeAlumno() {
  const { me } = useOutletContext() || {};
  const userName =
    me?.user?.nombre || me?.Usuario?.nombre || me?.Alumno?.Usuario?.nombre || 'Alumno';
  const first = (userName || '').split(' ')[0];
  const alumnoId = me?.Alumno?.id || me?.alumno_id || me?.alumno?.id;

  const [asistencias, setAsistencias] = useState([]);
  const [reservas, setReservas] = useState([]);
  const [rutinas, setRutinas] = useState([]);
  const [loading, setLoading] = useState(true);

  const safeGet = async (url) => { try { return await api.get(url); } catch { return null; } };

  useEffect(() => {
    let mounted = true;
    if (!alumnoId) { setLoading(false); return; }

    (async () => {
      try {
        setLoading(true);
        // ✅ Alumno debe usar /asistencias/mias (evita 403)
        const [A, Rsv, Ru] = await Promise.all([
          safeGet('/asistencias/mias'),
          safeGet('/clases/mis-reservas'),
          safeGet(`/rutinas?alumno_id=${alumnoId}`),
        ]);

        if (!mounted) return;
        setAsistencias(Array.isArray(A) ? A : []);
        setReservas(Array.isArray(Rsv) ? Rsv : []);
        setRutinas(Array.isArray(Ru) ? Ru : []);
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    return () => { mounted = false; };
  }, [alumnoId]);

  // === KPIs ===
  const kpis = useMemo(() => {
    // Días entrenados últimos 7 días (sin duplicados, sólo presentes)
    const now = new Date();
    const from = new Date(now);
    from.setDate(now.getDate() - 6); // hoy y 6 días previos
    from.setHours(0, 0, 0, 0);

    const daysSet = new Set();
    for (const a of asistencias || []) {
      const presente = (a.presente ?? a.asistio ?? true);
      const d = new Date(a.fecha || a.created_at || new Date());
      if (presente && d >= from) {
        const key = d.toISOString().slice(0,10);
        daysSet.add(key);
      }
    }

    const reservasActivas = (reservas || []).filter(r => {
      const st = (r.estado || '').toUpperCase();
      return st !== 'CANCELADO';
    }).length;

    const rutinasActivas = (rutinas && rutinas.length >= 0) ? rutinas.length : 1;

    return {
      entrenados7d: daysSet.size,
      reservasActivas,
      rutinasActivas: rutinasActivas || 1,
    };
  }, [asistencias, reservas, rutinas]);

  // === Estilos ===
  const s = {
    wrap: { display: 'grid', gap: 12 },
    hero: {
      borderRadius: 18,
      padding: '18px 20px',
      background: 'linear-gradient(135deg, rgba(16,185,129,.10), rgba(134,239,172,.25))',
      border: '1px solid rgba(16,185,129,.25)',
      boxShadow: '0 8px 24px rgba(16,185,129,.12)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      flexWrap: 'wrap',
      gap: 12,
    },
    title: { margin: 0, fontSize: 24, fontWeight: 800, color: '#065f46' },
    subtitle: { margin: 0, color: '#335', opacity: .8, fontWeight: 500 },
    stats: {
      display: 'grid',
      gridTemplateColumns: 'repeat(3, minmax(120px, 1fr))',
      gap: 10,
      minWidth: 360,
    },
    stat: {
      background: 'rgba(255,255,255,.70)',
      border: '1px solid rgba(0,0,0,.06)',
      borderRadius: 14,
      padding: '10px 12px',
      textAlign: 'center',
      backdropFilter: 'blur(6px)',
      minWidth: 120,
    },
    statNum: { fontSize: 20, fontWeight: 800, color: '#065f46', lineHeight: 1 },
    statLbl: { fontSize: 12, color: '#475569' },

    grid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
      gap: 12,
    },
    card: {
      borderRadius: 16,
      background: 'rgba(255,255,255,.78)',
      border: '1px solid rgba(0,0,0,.06)',
      boxShadow: '0 8px 24px rgba(2, 10, 38, .08)',
      overflow: 'hidden',
      transition: 'transform .12s ease, box-shadow .12s ease, border-color .12s ease',
    },
    cardHead: (accent) => ({
      display: 'flex',
      alignItems: 'center',
      gap: 10,
      padding: '12px 14px',
      borderBottom: '1px solid rgba(0,0,0,.06)',
      background: `linear-gradient(120deg, ${accent}20, transparent)`,
      fontWeight: 800,
    }),
    icon: {
      width: 34,
      height: 34,
      display: 'grid',
      placeItems: 'center',
      borderRadius: 10,
      background: 'rgba(16,185,129,.12)',
      border: '1px solid rgba(16,185,129,.25)',
      fontSize: 18,
      color: '#065f46',
    },
    body: { padding: 14, color: '#334155' },
    ctaRow: { display: 'flex', gap: 8, marginTop: 8 },
    btn: {
      padding: '10px 14px',
      borderRadius: 12,
      border: '1px solid rgba(16,185,129,.35)',
      background: '#16a34a',
      color: '#fff',
      fontWeight: 800,
      boxShadow: '0 2px 8px rgba(16,185,129,.24)',
      textDecoration: 'none',
      display: 'inline-block',
      transition: 'transform .12s ease, box-shadow .12s ease, background .12s ease',
    },
    btnGhost: {
      padding: '10px 14px',
      borderRadius: 12,
      border: '1px solid rgba(0,0,0,.12)',
      background: 'transparent',
      color: '#0b1220',
      fontWeight: 700,
      textDecoration: 'none',
      display: 'inline-block',
    },
    quick: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
      gap: 10,
      marginTop: 2,
    },
    chip: {
      borderRadius: 12,
      padding: '10px 12px',
      background: 'rgba(255,255,255,.78)',
      border: '1px solid rgba(0,0,0,.06)',
      display: 'flex',
      alignItems: 'center',
      gap: 8,
      fontWeight: 700,
      color: '#0b1220',
      textDecoration: 'none',
      transition: 'transform .1s ease, box-shadow .1s ease',
    },
  };

  const onHoverUp   = (e) => (e.currentTarget.style.transform = 'translateY(-2px)');
  const onHoverDown = (e) => (e.currentTarget.style.transform = 'translateY(0)');

  return (
    <div style={s.wrap}>
      <section style={s.hero}>
        <div>
          <h3 style={s.title}>¡Hola {first}! 👋</h3>
          <p style={s.subtitle}>
            {loading ? 'Cargando tus datos…' : 'Gestioná tu rutina, reservá clases y revisá asistencias.'}
          </p>
        </div>

        <div style={s.stats}>
          <div style={s.stat}>
            <div style={s.statNum}>{loading ? '—' : kpis.entrenados7d}</div>
            <div style={s.statLbl}>Días entrenados (sem)</div>
          </div>
          <div style={s.stat}>
            <div style={s.statNum}>{loading ? '—' : kpis.reservasActivas}</div>
            <div style={s.statLbl}>Clases reservadas</div>
          </div>
          <div style={s.stat}>
            <div style={s.statNum}>{loading ? '—' : kpis.rutinasActivas}</div>
            <div style={s.statLbl}>Rutinas activas</div>
          </div>
        </div>
      </section>

      <section style={s.grid}>
        <article style={s.card} onMouseEnter={onHoverUp} onMouseLeave={onHoverDown}>
          <div style={s.cardHead('#16a34a')}>
            <div style={s.icon}>🏋️‍♂️</div>
            <span>Mi rutina</span>
          </div>
          <div style={s.body}>
            <p className="mb-2">
              Accedé a tu rutina personalizada asignada por tu profesor. Seguimiento por series,
              repeticiones y cargas.
            </p>
            <div style={s.ctaRow}>
              <Link to="/alumno/rutina" style={s.btn}>Ver rutina</Link>
              <Link to="/alumno/asistencias" style={s.btnGhost}>Progreso</Link>
            </div>
          </div>
        </article>

        <article style={s.card} onMouseEnter={onHoverUp} onMouseLeave={onHoverDown}>
          <div style={s.cardHead('#10b981')}>
            <div style={{ ...s.icon, background: 'rgba(5,150,105,.12)', borderColor: 'rgba(5,150,105,.25)' }}>📅</div>
            <span>Clases</span>
          </div>
          <div style={s.body}>
            <p className="mb-2">
              Reservá tu lugar en las clases disponibles y gestioná tus reservas activas.
            </p>
            <div style={s.ctaRow}>
              <Link to="/alumno/clases" style={s.btn}>Ver clases</Link>
              <Link to="/alumno/clases" style={s.btnGhost}>Mis reservas</Link>
            </div>
          </div>
        </article>

        <article style={s.card} onMouseEnter={onHoverUp} onMouseLeave={onHoverDown}>
          <div style={s.cardHead('#22c55e')}>
            <div style={{ ...s.icon, background: 'rgba(34,197,94,.12)', borderColor: 'rgba(34,197,94,.25)' }}>✅</div>
            <span>Asistencias</span>
          </div>
          <div style={s.body}>
            <p className="mb-2">
              Consultá tu historial de asistencias y filtrá por fecha para ver tu constancia.
            </p>
            <div style={s.ctaRow}>
              <Link to="/alumno/asistencias" style={s.btn}>Ver asistencias</Link>
              <Link to="/alumno/asistencias" style={s.btnGhost}>Sólo hoy</Link>
            </div>
          </div>
        </article>
      </section>

      <section style={s.quick}>
        <Link to="/alumno/rutina" style={s.chip} onMouseEnter={onHoverUp} onMouseLeave={onHoverDown} title="Ir a mi rutina">
          💡 Consejos rápidos
        </Link>
        <Link to="/alumno/clases" style={s.chip} onMouseEnter={onHoverUp} onMouseLeave={onHoverDown} title="Reservar una clase">
          ➕ Reservar clase
        </Link>
        <Link to="/alumno/asistencias" style={s.chip} onMouseEnter={onHoverUp} onMouseLeave={onHoverDown} title="Ver historial">
          📈 Ver progreso
        </Link>
        <Link to="/alumno" style={s.chip} onMouseEnter={onHoverUp} onMouseLeave={onHoverDown} title="Actualizar">
          🔄 Actualizar panel
        </Link>
      </section>
    </div>
  );
}
