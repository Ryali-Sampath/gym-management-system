// backend/src/controllers/adminController.js
import { Alumno, Membresia, Pago } from '../models/index.js';
import { Op } from 'sequelize';

export const stats = async (_req, res) => {
  try {
    const alumnos = await Alumno.count();
    const activas = await Membresia.count({ where: { estado: 'ACTIVA' } });

    const inicioMes = new Date();
    inicioMes.setDate(1);
    inicioMes.setHours(0, 0, 0, 0);

    const pagosMes = await Pago.count({ where: { fecha: { [Op.gte]: inicioMes } } });
    const ingresos =
      (await Pago.sum('monto', { where: { fecha: { [Op.gte]: inicioMes } } })) || 0;

    res.json({ alumnos, activas, pagosMes, ingresosMes: ingresos });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Error obteniendo estadísticas' });
  }
};
