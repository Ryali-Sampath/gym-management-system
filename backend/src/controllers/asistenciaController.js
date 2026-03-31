// backend/src/controllers/asistenciaController.js
import { Op } from 'sequelize';
import { Asistencia, Alumno, Usuario } from '../models/index.js';

// helper: obtener alumno_id desde req.user.id
async function getAlumnoIdFromUser(userId) {
  const a = await Alumno.findOne({ where: { usuario_id: userId } });
  return a?.id || null;
}

// POST /asistencias (ADMIN/COACH)
export const marcar = async (req, res) => {
  try {
    const { alumno_id, fecha, presente = true, nota = '' } = req.body;
    if (!alumno_id) return res.status(400).json({ error: 'alumno_id requerido' });

    const row = await Asistencia.create({
      alumno_id,
      fecha: fecha ? new Date(fecha) : new Date(),
      presente: !!presente,
      nota: nota || null,
    });

    res.status(201).json(row);
  } catch (e) {
    console.error('asistencias.marcar', e);
    res.status(500).json({ error: e.message || 'No se pudo registrar la asistencia' });
  }
};

// GET /asistencias (ADMIN/COACH) ?alumno_id=&desde=&hasta=
export const listar = async (req, res) => {
  try {
    const { alumno_id, desde, hasta } = req.query;
    const where = {};
    if (alumno_id) where.alumno_id = alumno_id;
    if (desde || hasta) {
      where.fecha = {};
      if (desde) where.fecha[Op.gte] = new Date(desde);
      if (hasta) where.fecha[Op.lte] = new Date(hasta);
    }

    const data = await Asistencia.findAll({
      where,
      include: [
        {
          model: Alumno,
          include: [
            {
              model: Usuario,
              as: 'Usuario', // 👈 alias obligatorio
              attributes: ['id', 'nombre', 'email', 'telefono', 'rol', 'activo', 'created_at', 'updated_at'],
            },
          ],
        },
      ],
      order: [['fecha', 'DESC']],
    });

    res.json(data);
  } catch (e) {
    console.error('asistencias.listar', e);
    res.status(500).json({ error: e.message || 'Error listando asistencias' });
  }
};

// GET /asistencias/mias (ALUMNO)
export const listarMias = async (req, res) => {
  try {
    const userId = req.user?.id;
    const alumnoId = await getAlumnoIdFromUser(userId);
    if (!alumnoId) return res.status(400).json({ error: 'Tu usuario no está asociado a un alumno' });

    const data = await Asistencia.findAll({
      where: { alumno_id: alumnoId },
      order: [['fecha', 'DESC']],
    });

    res.json(data);
  } catch (e) {
    console.error('asistencias.listarMias', e);
    res.status(500).json({ error: e.message || 'Error listando asistencias' });
  }
};

// PUT /asistencias/:id (ADMIN/COACH)
export const actualizar = async (req, res) => {
  try {
    const { id } = req.params;
    const a = await Asistencia.findByPk(id);
    if (!a) return res.status(404).json({ error: 'Asistencia no encontrada' });

    const { alumno_id, fecha, presente, nota } = req.body;

    if (alumno_id !== undefined) a.alumno_id = alumno_id;
    if (fecha !== undefined) a.fecha = fecha ? new Date(fecha) : a.fecha;
    if (presente !== undefined) a.presente = !!presente;
    if (nota !== undefined) a.nota = nota || null;

    await a.save();
    res.json(a);
  } catch (e) {
    console.error('asistencias.actualizar', e);
    res.status(500).json({ error: e.message || 'No se pudo actualizar la asistencia' });
  }
};

// DELETE /asistencias/:id (ADMIN/COACH)
export const eliminar = async (req, res) => {
  try {
    const { id } = req.params;
    const a = await Asistencia.findByPk(id);
    if (!a) return res.status(404).json({ error: 'Asistencia no encontrada' });
    await a.destroy();
    res.json({ ok: true });
  } catch (e) {
    console.error('asistencias.eliminar', e);
    res.status(500).json({ error: e.message || 'No se pudo eliminar la asistencia' });
  }
};
