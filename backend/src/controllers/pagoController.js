// backend/src/controllers/pagoController.js
import { Pago, Alumno } from '../models/index.js';
import { includeUserPublic } from '../utils/includeUserPublic.js';

export const listar = async (_req, res) => {
  try {
    const items = await Pago.findAll({
      attributes: [
        'id',
        'alumno_id',
        'monto',
        'metodo',
        'fecha',
        'concepto',
        ['created_at', 'createdAt'], // alias desde columna real
        ['updated_at', 'updatedAt'],
      ],
      include: [
        {
          model: Alumno,
          attributes: [
            'id',
            'usuario_id',
            ['fecha_nac', 'fecha_nacimiento'],
            'sexo',
            'altura_cm',
            'peso_kg',
            'notas',
            ['created_at', 'createdAt'],
            ['updated_at', 'updatedAt'],
          ],
          include: [includeUserPublic],
        },
      ],
      order: [['fecha', 'DESC']],
    });

    res.json(items);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message || 'Error listando pagos' });
  }
};

export const crear = async (req, res) => {
  try {
    const { alumno_id, monto, metodo, fecha, concepto } = req.body;
    const p = await Pago.create({
      alumno_id,
      monto,
      metodo: metodo || 'EFECTIVO',
      fecha: fecha || new Date(),
      concepto: concepto || null,
    });
    res.status(201).json(p);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message || 'No se pudo crear el pago' });
  }
};

export const eliminar = async (req, res) => {
  try {
    const { id } = req.params;
    const p = await Pago.findByPk(id);
    if (!p) return res.status(404).json({ error: 'Pago no encontrado' });
    await p.destroy();
    res.json({ ok: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message || 'No se pudo eliminar' });
  }
};
