// src/pages/AlumnoRutina.jsx
import React, { useEffect, useMemo, useState } from "react";
import { api } from "../api/client";

export default function AlumnoRutina() {
  const [rutinas, setRutinas] = useState([]);
  const [sel, setSel] = useState(null);
  const [err, setErr] = useState("");
  const [prog, setProg] = useState({}); // {detalleId: {peso:'', repeticiones:'', fecha:''}}
  const [loadingList, setLoadingList] = useState(false);
  const [loadingOne, setLoadingOne] = useState(false);

  // Carga inicial: saco el alumno_id (vía /me) y traigo sus rutinas (sin detalles)
  useEffect(() => {
    (async () => {
      try {
        setLoadingList(true);

        // Si no tenés /me, reemplazá por un alumno_id fijo o de tu store
        const me = await api.get("/me"); // opcional
        const alumnoId = me?.Alumno?.id || me?.alumno_id || "";

        if (!alumnoId) {
          setErr("No se encontró alumno_id para cargar rutinas.");
          setRutinas([]);
          return;
        }

        const rs = await api.get(`/rutinas?alumno_id=${alumnoId}`);
        setRutinas(Array.isArray(rs) ? rs : []);
        setErr("");
      } catch (e) {
        setErr(e?.message || "No se pudo cargar");
        setRutinas([]);
      } finally {
        setLoadingList(false);
      }
    })();
  }, []);

  // Al tocar “Ver” en una rutina del listado, traemos la rutina con sus Detalles
  const verRutina = async (rutina) => {
    try {
      setLoadingOne(true);
      const full = await api.get(`/rutinas/${rutina.id}`);
      // full debe traer { ... , Detalles:[...] } (backend: include: [{as:'Detalles'}])
      setSel(full || rutina);
      setErr("");
    } catch (e) {
      setErr(e?.response?.data?.error || e?.message || "No se pudo cargar la rutina");
    } finally {
      setLoadingOne(false);
    }
  };

  const detalles = useMemo(() => {
    if (!sel) return [];
    const d = sel.Detalles || sel.detalles || [];
    return Array.isArray(d) ? d : [];
  }, [sel]);

  const saveProgreso = async (detalleId) => {
    try {
      const p = prog[detalleId] || {};
      const payload = {
        detalle_id: detalleId,
        fecha: (p.fecha || new Date().toISOString().slice(0, 10)),
        peso: p.peso || "",
        repeticiones: p.repeticiones || "",
      };
      // Nota: si aún no tenés /progresos, comentá esta línea.
      await api.post("/progresos", payload);

      setProg((prev) => ({
        ...prev,
        [detalleId]: { peso: "", repeticiones: "", fecha: payload.fecha },
      }));
      alert("Progreso guardado");
    } catch (e) {
      alert(e?.response?.data?.error || e?.message || "No se pudo guardar el progreso");
    }
  };

  return (
    <div className="container" style={{ padding: 14 }}>
      <h2>Mi rutina</h2>

      {err && <div className="text-danger">{err}</div>}

      <div className="card">
        <div className="card-header">
          <strong>Mis rutinas</strong>
        </div>
        <div className="card-body">
          {loadingList && <div className="small-muted">Cargando…</div>}

          {!loadingList && rutinas.length === 0 && (
            <div className="small-muted">Aún no tenés rutinas asignadas</div>
          )}

          <div className="list">
            {rutinas.map((r) => (
              <div
                key={r.id}
                className="list-item"
                style={sel?.id === r.id ? { background: "rgba(34,197,94,.08)" } : undefined}
              >
                <div className="fw-bold">{r.nombre}</div>
                <div className="small-muted">
                  {(r.objetivo || "—") + " • " + (r.tipo || "")}
                </div>
                <div style={{ marginTop: 6 }}>
                  <button
                    className="btn btn-outline"
                    onClick={() => verRutina(r)}
                    disabled={loadingOne}
                  >
                    {loadingOne && sel?.id === r.id ? "Cargando…" : "Ver"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {sel && (
        <div className="card" style={{ marginTop: 12 }}>
          <div className="card-header">
            <strong>{sel.nombre}</strong>
          </div>
          <div className="card-body">
            <div className="table-wrapper">
              <table className="table">
                <thead>
                  <tr>
                    <th>Dia</th>
                    <th>Ejercicio</th>
                    <th>Series</th>
                    <th>Reps</th>
                    <th>Peso obj.</th>
                    <th>Descanso</th>
                    <th>Notas</th>
                    <th>Mi semana</th>
                  </tr>
                </thead>
                <tbody>
                  {detalles.length === 0 && (
                    <tr>
                      <td colSpan={8} className="small-muted">
                        Sin ejercicios aún
                      </td>
                    </tr>
                  )}
                  {detalles.map((d) => {
                    const p = prog[d.id] || {};
                    return (
                      <tr key={d.id}>
                        <td>{d.dia || "—"}</td>
                        <td>{d.ejercicio || "—"}</td>
                        <td>{d.series ?? "—"}</td>
                        <td>{d.reps ?? "—"}</td>
                        <td>{d.peso ?? "—"}</td>
                        <td>{d.descanso ?? "—"}</td>
                        <td className="text-truncate" title={d.notas || ""}>
                          {d.notas || "—"}
                        </td>
                        <td>
                          <div
                            style={{
                              display: "grid",
                              gridTemplateColumns: "1fr 1fr 1fr",
                              gap: 6,
                            }}
                          >
                            <input
                              placeholder="Peso"
                              value={p.peso || ""}
                              onChange={(e) =>
                                setProg((prev) => ({
                                  ...prev,
                                  [d.id]: { ...prev[d.id], peso: e.target.value },
                                }))
                              }
                            />
                            <input
                              placeholder="Reps"
                              value={p.repeticiones || ""}
                              onChange={(e) =>
                                setProg((prev) => ({
                                  ...prev,
                                  [d.id]: { ...prev[d.id], repeticiones: e.target.value },
                                }))
                              }
                            />
                            <input
                              type="date"
                              value={(p.fecha || "").slice(0, 10)}
                              onChange={(e) =>
                                setProg((prev) => ({
                                  ...prev,
                                  [d.id]: { ...prev[d.id], fecha: e.target.value },
                                }))
                              }
                            />
                          </div>
                          <button
                            className="btn btn-outline"
                            style={{ marginTop: 6 }}
                            onClick={() => saveProgreso(d.id)}
                          >
                            Guardar
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
