// backend/src/controllers/rutinaController.js
import { Op, fn, col, literal } from 'sequelize';
import {
  sequelize,
  Rutina,
  RutinaDetalle,
  RutinaAsignacion,
} from '../models/index.js';

// --------------------------------------
// Utiles
// --------------------------------------
const DIAS = ['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'];
const normDia = (d) => {
  if (!d) return null;
  const s = String(d).trim();
  const hit = DIAS.find(x => x.toLowerCase() === s.toLowerCase());
  return hit || s;
};

// Subconsulta robusta para contar ejercicios sin joins
// Cuenta filas en rutina_detalles para cada rutina
const EJERC_SUBQ = literal(
  '(SELECT COUNT(*) FROM rutina_detalles d WHERE d.rutina_id = `Rutina`.`id`)'
);

// Helper: listado con contador por subconsulta (sin GROUP BY)
const listConCount = async (findOptions = {}) => {
  const base = {
    attributes: {
      include: [[EJERC_SUBQ, 'ejerc']],
    },
    order: [['created_at', 'DESC']],
    subQuery: false,
  };
  return Rutina.findAll({ ...base, ...findOptions });
};

// --------------------------------------
// RUTINAS
// --------------------------------------

// GET /api/rutinas?alumno_id=..&tipo=GENERAL|PERSONAL
export const listarRutinas = async (req, res) => {
  try {
    const { alumno_id, tipo } = req.query;

    // 1) Biblioteca GENERAL
    if (tipo === 'GENERAL') {
      const rows = await listConCount({ where: { tipo: 'GENERAL' } });
      return res.json(rows);
    }

    // 2) Biblioteca PERSONAL (opcionalmente filtrada por alumno)
    if (tipo === 'PERSONAL') {
      const where = { tipo: 'PERSONAL' };
      if (alumno_id) where.alumno_id = alumno_id;
      const rows = await listConCount({ where });
      return res.json(rows);
    }

    // 3) Vista de alumno: personales propias + generales asignadas
    if (alumno_id) {
      const personales = await listConCount({ where: { alumno_id } });

      // Para las asignadas, usamos la misma subconsulta + join SOLO de asignaciones
      const asignadas = await listConCount({
        where: { tipo: 'GENERAL' },
        include: [{
          model: RutinaAsignacion,
          as: 'Asignaciones',
          required: true,
          where: { alumno_id },
          attributes: [],
        }],
      });

      // merge por id para evitar duplicados
      const map = new Map();
      [...personales, ...asignadas].forEach(r => map.set(r.id, r));
      return res.json(Array.from(map.values()));
    }

    // 4) Sin filtros: todas con contador
    const rows = await listConCount();
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: e.message || 'Error listando rutinas' });
  }
};

// GET /api/rutinas/:id
export const obtenerRutina = async (req, res) => {
  try {
    const { id } = req.params;
    const r = await Rutina.findByPk(id, {
      attributes: {
        include: [[EJERC_SUBQ, 'ejerc']],
      },
      include: [{ model: RutinaDetalle, as: 'Detalles' }],
      order: [
        [{ model: RutinaDetalle, as: 'Detalles' }, 'dia', 'ASC'],
        [{ model: RutinaDetalle, as: 'Detalles' }, 'orden', 'ASC'],
        [{ model: RutinaDetalle, as: 'Detalles' }, 'id', 'ASC'],
      ],
    });
    if (!r) return res.status(404).json({ error: 'Rutina no encontrada' });
    res.json(r);
  } catch (e) {
    res.status(500).json({ error: e.message || 'Error obteniendo rutina' });
  }
};

// POST /api/rutinas
export const crearRutina = async (req, res) => {
  try {
    const b = req.body || {};
    const alumno_id = b.alumno_id ?? b.alumnoId ?? null;

    // nombre o titulo (fallback)
    let nombre = (b.nombre ?? b.titulo ?? '').toString().trim();
    if (!nombre) {
      const iso = new Date().toISOString().slice(0, 10);
      nombre = `Rutina ${iso}`;
    }

    const objetivo = b.objetivo ?? null;
    const notas    = b.notas ?? null;
    const activa   = b.activa ?? true;
    const tipo     = b.tipo === 'GENERAL' ? 'GENERAL' : 'PERSONAL';

    if (tipo === 'PERSONAL' && !alumno_id) {
      return res.status(400).json({ error: 'Faltan datos: alumno_id' });
    }

    const r = await Rutina.create({ alumno_id, nombre, objetivo, notas, activa, tipo });
    res.status(201).json(r);
  } catch (e) {
    res.status(500).json({ error: e.message || 'No se pudo crear la rutina' });
  }
};

// PUT /api/rutinas/:id
export const actualizarRutina = async (req, res) => {
  try {
    const { id } = req.params;
    const r = await Rutina.findByPk(id);
    if (!r) return res.status(404).json({ error: 'Rutina no encontrada' });

    const b = req.body || {};
    if (b.nombre !== undefined || b.titulo !== undefined) {
      r.nombre = (b.nombre ?? b.titulo ?? r.nombre).toString().trim();
    }
    if (b.objetivo !== undefined) r.objetivo = b.objetivo;
    if (b.notas !== undefined)    r.notas    = b.notas;
    if (b.activa !== undefined)   r.activa   = !!b.activa;

    await r.save();
    res.json(r);
  } catch (e) {
    res.status(500).json({ error: e.message || 'No se pudo actualizar la rutina' });
  }
};

// DELETE /api/rutinas/:id
export const eliminarRutina = async (req, res) => {
  try {
    const { id } = req.params;
    const r = await Rutina.findByPk(id);
    if (!r) return res.status(404).json({ error: 'Rutina no encontrada' });
    await r.destroy();
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: e.message || 'No se pudo eliminar la rutina' });
  }
};

// --------------------------------------
// DETALLES (EJERCICIOS)
// --------------------------------------

// GET /api/rutinas/:id/detalles
export const listarDetalles = async (req, res) => {
  try {
    const { id } = req.params;
    const dets = await RutinaDetalle.findAll({
      where: { rutina_id: id },
      order: [['dia','ASC'], ['orden','ASC'], ['id','ASC']],
    });
    res.json(dets);
  } catch (e) {
    res.status(500).json({ error: e.message || 'Error listando detalles' });
  }
};

// POST /api/rutinas/:id/detalles
export const agregarDetalle = async (req, res) => {
  try {
    const { id } = req.params;
    const { dia, ejercicio, series, reps, peso, descanso, notas, orden } = req.body;
    if (!dia || !ejercicio) return res.status(400).json({ error: 'Faltan datos: dia, ejercicio' });

    const row = await RutinaDetalle.create({
      rutina_id: id,
      dia: normDia(dia),
      ejercicio: String(ejercicio),
      series: series ?? null,
      reps: reps ?? null,
      peso: peso ?? null,
      descanso: descanso ?? null,
      notas: notas ?? null,
      orden: orden ?? null,
    });
    res.status(201).json(row);
  } catch (e) {
    res.status(500).json({ error: e.message || 'No se pudo crear el detalle' });
  }
};

// PUT /api/rutinas/:id/detalles/:detalleId
export const actualizarDetalle = async (req, res) => {
  try {
    const { id, detalleId } = req.params;
    const d = await RutinaDetalle.findOne({ where: { id: detalleId, rutina_id: id } });
    if (!d) return res.status(404).json({ error: 'Detalle no encontrado' });

    const { dia, ejercicio, series, reps, peso, descanso, notas, orden } = req.body;
    if (dia !== undefined) d.dia = normDia(dia);
    if (ejercicio !== undefined) d.ejercicio = ejercicio;
    if (series !== undefined) d.series = series;
    if (reps !== undefined) d.reps = reps;
    if (peso !== undefined) d.peso = peso;
    if (descanso !== undefined) d.descanso = descanso;
    if (notas !== undefined) d.notas = notas;
    if (orden !== undefined) d.orden = orden;

    await d.save();
    res.json(d);
  } catch (e) {
    res.status(500).json({ error: e.message || 'No se pudo actualizar el detalle' });
  }
};

// DELETE /api/rutinas/:id/detalles/:detalleId
export const eliminarDetalle = async (req, res) => {
  try {
    const { id, detalleId } = req.params;
    const d = await RutinaDetalle.findOne({ where: { id: detalleId, rutina_id: id } });
    if (!d) return res.status(404).json({ error: 'Detalle no encontrado' });
    await d.destroy();
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: e.message || 'No se pudo eliminar el detalle' });
  }
};

// --------------------------------------
// BULK por día (para editor interactivo)
// --------------------------------------
export const upsertDetallesBulk = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { id } = req.params;
    const { porDia = {}, reemplazar = true } = req.body;

    for (const key of Object.keys(porDia)) {
      const dia = normDia(key);
      const lista = Array.isArray(porDia[key]) ? porDia[key] : [];
      if (reemplazar) {
        await RutinaDetalle.destroy({ where: { rutina_id: id, dia }, transaction: t });
      }
      let idx = 1;
      for (const it of lista) {
        await RutinaDetalle.create({
          rutina_id: id,
          dia,
          ejercicio: String(it.ejercicio || ''),
          series: it.series ?? null,
          reps: it.reps ?? null,
          peso: it.peso ?? null,
          descanso: it.descanso ?? null,
          notas: it.notas ?? null,
          orden: it.orden ?? idx,
        }, { transaction: t });
        idx++;
      }
    }

    await t.commit();
    const dets = await RutinaDetalle.findAll({
      where: { rutina_id: id },
      order: [['dia','ASC'],['orden','ASC'],['id','ASC']]
    });
    res.json({ ok: true, detalles: dets });
  } catch (e) {
    await t.rollback();
    res.status(500).json({ error: e.message || 'No se pudo guardar en bloque' });
  }
};

// --------------------------------------
// ASIGNACIONES (Rutinas GENERALES -> Alumnos)
// --------------------------------------

// POST /api/rutinas/asignar  { rutina_id, alumno_id }
export const asignarRutinaGeneral = async (req, res) => {
  try {
    const { rutina_id, alumno_id } = req.body || {};
    if (!rutina_id || !alumno_id) {
      return res.status(400).json({ error: 'Faltan datos: rutina_id, alumno_id' });
    }

    const r = await Rutina.findByPk(rutina_id);
    if (!r || r.tipo !== 'GENERAL') {
      return res.status(400).json({ error: 'La rutina debe ser GENERAL' });
    }

    const row = await RutinaAsignacion.findOrCreate({
      where: { rutina_id, alumno_id },
      defaults: { rutina_id, alumno_id },
    });
    res.status(201).json(row[0]);
  } catch (e) {
    res.status(500).json({ error: e.message || 'No se pudo asignar' });
  }
};

// DELETE /api/rutinas/asignar  (body: { rutina_id, alumno_id })
export const desasignarRutinaGeneral = async (req, res) => {
  try {
    const { rutina_id, alumno_id } = req.body || {};
    if (!rutina_id || !alumno_id) {
      return res.status(400).json({ error: 'Faltan datos: rutina_id, alumno_id' });
    }
    await RutinaAsignacion.destroy({ where: { rutina_id, alumno_id } });
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: e.message || 'No se pudo desasignar' });
  }
};

// GET /api/rutinas/asignadas?alumno_id=...
export const listarAsignadas = async (req, res) => {
  try {
    const { alumno_id } = req.query;
    if (!alumno_id) return res.status(400).json({ error: 'alumno_id requerido' });

    // Misma subconsulta + join de asignaciones
    const rows = await listConCount({
      where: { tipo: 'GENERAL' },
      include: [{
        model: RutinaAsignacion,
        as: 'Asignaciones',
        required: true,
        where: { alumno_id },
        attributes: [],
      }],
    });
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: e.message || 'Error listando asignaciones' });
  }
};
