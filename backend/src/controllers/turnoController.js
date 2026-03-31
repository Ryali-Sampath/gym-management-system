// backend/src/controllers/turnoController.js
import { Clase, ReservaTurno } from '../models/index.js';
import { Op } from 'sequelize';

// ADMIN: crear reserva manual para un alumno concreto
export const reservarTurno = async (req, res) => {
  try {
    const { clase_id, alumno_id } = req.body;
    if (!clase_id || !alumno_id) return res.status(400).json({ error: 'Faltan datos' });

    const clase = await Clase.findByPk(clase_id);
    if (!clase) return res.status(404).json({ error: 'Clase no encontrada' });

    const dup = await ReservaTurno.findOne({
      where: { clase_id, alumno_id, estado: { [Op.ne]: 'CANCELADO' } },
    });
    if (dup) return res.status(409).json({ error: 'El alumno ya tiene reserva' });

    if (!clase.sin_limite && clase.cupo_max != null) {
      const reservados = await ReservaTurno.count({
        where: { clase_id, estado: { [Op.ne]: 'CANCELADO' } },
      });
      if (reservados >= Number(clase.cupo_max)) {
        return res.status(409).json({ error: 'Cupo completo' });
      }
    }

    const r = await ReservaTurno.create({ clase_id, alumno_id, estado: 'RESERVADO' });
    res.status(201).json(r);
  } catch (e) {
    console.error('reservarTurno error:', e);
    res.status(500).json({ error: e.message || 'No se pudo reservar' });
  }
};

// ADMIN: cancelar SIEMPRE (sin límite de tiempo)
export const cancelarReserva = async (req, res) => {
  try {
    const { id } = req.params; // id de la reserva
    const r = await ReservaTurno.findByPk(id);
    if (!r) return res.status(404).json({ error: 'Reserva no encontrada' });

    r.estado = 'CANCELADO';
    await r.save();
    res.json({ ok: true });
  } catch (e) {
    console.error('cancelarReserva error:', e);
    res.status(500).json({ error: e.message || 'No se pudo cancelar' });
  }
};

// ADMIN: listar reservas (opcional filtro por clase_id)
export const listarReservas = async (req, res) => {
  try {
    const { clase_id } = req.query;
    const where = {};
    if (clase_id) where.clase_id = clase_id;

    const items = await ReservaTurno.findAll({
      where,
      order: [['created_at', 'DESC']],
      attributes: { include: [['created_at', 'createdAt'], ['updated_at', 'updatedAt']] },
    });
    res.json(items);
  } catch (e) {
    console.error('listarReservas error:', e);
    res.status(500).json({ error: e.message || 'Error listando reservas' });
  }
};
