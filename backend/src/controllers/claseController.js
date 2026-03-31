// backend/src/controllers/claseController.js
import { Alumno, Clase, ReservaTurno } from '../models/index.js';
import { Op, Sequelize } from 'sequelize';

// ----- Helpers -----
async function getAlumnoIdFromUser(userId) {
  const alumno = await Alumno.findOne({ where: { usuario_id: userId } });
  return alumno?.id || null;
}

// ----- Listado de clases (logueados) -----
// NOTA MySQL/MariaDB: usar backticks en el literal para evitar el error de sintaxis
export const listar = async (_req, res) => {
  try {
    const rows = await Clase.findAll({
      attributes: {
        include: [
          [
            Sequelize.literal(
              `(SELECT COUNT(*)
                  FROM reservas_turno r
                 WHERE r.clase_id = \`Clase\`.\`id\`
                   AND (r.estado IS NULL OR r.estado <> 'CANCELADO'))`
            ),
            'reservados',
          ],
        ],
      },
      order: [['fecha_hora', 'ASC']],
    });
    res.json(rows);
  } catch (e) {
    console.error('clases.listar error:', e);
    res.status(500).json({ error: e.message || 'Error listando clases' });
  }
};

// ----- Alumno: reservar -----
export const reservar = async (req, res) => {
  try {
    const claseId = req.params.id;
    const userId = req.user?.id;
    const alumnoId = await getAlumnoIdFromUser(userId);
    if (!alumnoId) return res.status(400).json({ error: 'Tu usuario no está asociado a un alumno' });

    const clase = await Clase.findByPk(claseId);
    if (!clase) return res.status(404).json({ error: 'Clase no encontrada' });

    // ¿tiene YA una reserva activa (para cualquier clase)?
    const otraActiva = await ReservaTurno.findOne({
      where: { alumno_id: alumnoId, estado: { [Op.ne]: 'CANCELADO' } },
    });
    if (otraActiva) {
      if (String(otraActiva.clase_id) === String(claseId)) {
        return res.status(409).json({ error: 'Ya tenés una reserva para esta clase' });
      }
      return res
        .status(409)
        .json({ error: 'Ya tenés una reserva activa. Cancelala para elegir otra.' });
    }

    // ¿cupo lleno?
    if (!clase.sin_limite && clase.cupo_max != null) {
      const tomadas = await ReservaTurno.count({
        where: { clase_id: claseId, estado: { [Op.ne]: 'CANCELADO' } },
      });
      if (tomadas >= Number(clase.cupo_max)) {
        return res.status(400).json({ error: 'Cupo completo' });
      }
    }

    const r = await ReservaTurno.create({
      clase_id: claseId,
      alumno_id: alumnoId,
      estado: 'RESERVADO',
    });

    res.status(201).json(r);
  } catch (e) {
    console.error('clases.reservar error:', e);
    res.status(500).json({ error: e.message || 'No se pudo reservar la clase' });
  }
};

// ----- Alumno: cancelar reserva -----
export const cancelarReserva = async (req, res) => {
  try {
    const claseId = req.params.id;
    const userId = req.user?.id;
    const alumnoId = await getAlumnoIdFromUser(userId);
    if (!alumnoId) return res.status(400).json({ error: 'Tu usuario no está asociado a un alumno' });

    const r = await ReservaTurno.findOne({ where: { clase_id: claseId, alumno_id: alumnoId } });
    if (!r) return res.status(404).json({ error: 'Reserva no encontrada' });

    // Regla laxa: permitimos cancelar siempre (si querés tiempo, se agrega acá)
    r.estado = 'CANCELADO';
    await r.save();
    return res.json({ ok: true });
  } catch (e) {
    console.error('clases.cancelarReserva error:', e);
    res.status(500).json({ error: e.message || 'No se pudo cancelar' });
  }
};

// ----- Alumno: mis reservas -----
export const misReservas = async (req, res) => {
  try {
    const userId = req.user?.id;
    const alumnoId = await getAlumnoIdFromUser(userId);
    if (!alumnoId) return res.status(400).json({ error: 'Tu usuario no está asociado a un alumno' });

    const rows = await ReservaTurno.findAll({
      where: { alumno_id: alumnoId, estado: { [Op.ne]: 'CANCELADO' } },
      include: [{ model: Clase }],
      order: [['created_at', 'DESC']],
    });
    res.json(rows);
  } catch (e) {
    console.error('clases.misReservas error:', e);
    res.status(500).json({ error: e.message || 'Error listando reservas' });
  }
};

// ----- ADMIN/COACH: CRUD -----
export const crear = async (req, res) => {
  try {
    const { nombre, fecha_hora, cupo_max = null, sin_limite = false, cancel_limit_horas = 1 } =
      req.body;
    const r = await Clase.create({ nombre, fecha_hora, cupo_max, sin_limite, cancel_limit_horas });
    res.status(201).json(r);
  } catch (e) {
    console.error('clases.crear error:', e);
    res.status(500).json({ error: e.message || 'No se pudo crear la clase' });
  }
};

export const actualizar = async (req, res) => {
  try {
    const { id } = req.params;
    const row = await Clase.findByPk(id);
    if (!row) return res.status(404).json({ error: 'Clase no encontrada' });

    const { nombre, fecha_hora, cupo_max, sin_limite, cancel_limit_horas } = req.body;
    await row.update({ nombre, fecha_hora, cupo_max, sin_limite, cancel_limit_horas });
    res.json(row);
  } catch (e) {
    console.error('clases.actualizar error:', e);
    res.status(500).json({ error: e.message || 'No se pudo actualizar' });
  }
};

export const eliminar = async (req, res) => {
  try {
    const { id } = req.params;
    const row = await Clase.findByPk(id);
    if (!row) return res.status(404).json({ error: 'Clase no encontrada' });

    await row.destroy();
    res.json({ ok: true });
  } catch (e) {
    console.error('clases.eliminar error:', e);
    res.status(500).json({ error: e.message || 'No se pudo eliminar' });
  }
};
