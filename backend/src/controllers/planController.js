// backend/src/controllers/planController.js
import { Plan, PrecioHistorial, sequelize } from '../models/index.js';

async function getUltimoHistorial(planId) {
  return await PrecioHistorial.findOne({ where: { plan_id: planId }, order: [['desde', 'DESC']] });
}

export const listar = async (_req, res) => {
  try {
    const planes = await Plan.findAll({
      order: [['createdAt', 'DESC']],
      include: [{ model: PrecioHistorial, required: false, separate: true, limit: 1, order: [['desde', 'DESC']] }],
    });

    const data = planes.map((p) => {
      const json = p.toJSON();
      const hist = json.PrecioHistorials || json.PrecioHistorial || [];
      const ultimo = Array.isArray(hist) && hist.length ? hist[0] : null;
      const precioActual = ultimo?.precio_nuevo ?? null;
      const moneda = ultimo?.moneda ?? 'ARS';
      return {
        id: json.id,
        nombre: json.nombre,
        descripcion: json.descripcion,
        duracion_dias: json.duracion_dias,
        activo: json.activo,
        createdAt: json.createdAt,
        updatedAt: json.updatedAt,
        precio_actual: precioActual,
        precio: precioActual,
        moneda,
      };
    });

    res.json(data);
  } catch (e) {
    console.error('planes.listar error:', e);
    res.status(500).json({ error: e.message || 'Error listando planes' });
  }
};

export const crear = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { nombre, descripcion, duracion_dias, activo = true, precio, moneda = 'ARS', precio_desde } = req.body;
    if (!nombre?.trim()) {
      await t.rollback();
      return res.status(400).json({ error: 'Falta el nombre' });
    }

    const plan = await Plan.create(
      {
        nombre: nombre.trim(),
        descripcion: descripcion?.trim() || null,
        duracion_dias: duracion_dias ?? null,
        activo: !!activo,
      },
      { transaction: t }
    );

    if (precio !== undefined && precio !== null && precio !== '') {
      await PrecioHistorial.create(
        {
          plan_id: plan.id,
          precio_anterior: 0,
          precio_nuevo: Number(precio),
          moneda: (moneda || 'ARS').toUpperCase(),
          desde: precio_desde ? new Date(precio_desde) : new Date(),
        },
        { transaction: t }
      );
    }

    await t.commit();

    const ultimo = await getUltimoHistorial(plan.id);
    const precioActual = ultimo?.precio_nuevo ?? null;

    res.status(201).json({
      id: plan.id,
      nombre: plan.nombre,
      descripcion: plan.descripcion,
      duracion_dias: plan.duracion_dias,
      activo: plan.activo,
      createdAt: plan.createdAt,
      updatedAt: plan.updatedAt,
      precio_actual: precioActual,
      precio: precioActual,
      moneda: ultimo?.moneda ?? 'ARS',
    });
  } catch (e) {
    await t.rollback();
    console.error('planes.crear error:', e);
    res.status(500).json({ error: e.message || 'No se pudo crear el plan' });
  }
};

export const actualizar = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { id } = req.params;
    const plan = await Plan.findByPk(id, { transaction: t });
    if (!plan) {
      await t.rollback();
      return res.status(404).json({ error: 'Plan no encontrado' });
    }

    const { nombre, descripcion, duracion_dias, activo } = req.body;

    if (nombre !== undefined) plan.nombre = String(nombre).trim();
    if (descripcion !== undefined) plan.descripcion = descripcion?.toString().trim() || null;
    if (duracion_dias !== undefined)
      plan.duracion_dias = duracion_dias === null || duracion_dias === '' ? null : Number(duracion_dias);
    if (activo !== undefined) plan.activo = !!activo;

    await plan.save({ transaction: t });
    await t.commit();

    const ultimo = await getUltimoHistorial(plan.id);
    const precioActual = ultimo?.precio_nuevo ?? null;

    res.json({
      id: plan.id,
      nombre: plan.nombre,
      descripcion: plan.descripcion,
      duracion_dias: plan.duracion_dias,
      activo: plan.activo,
      createdAt: plan.createdAt,
      updatedAt: plan.updatedAt,
      precio_actual: precioActual,
      precio: precioActual,
      moneda: ultimo?.moneda ?? 'ARS',
    });
  } catch (e) {
    await t.rollback();
    console.error('planes.actualizar error:', e);
    res.status(500).json({ error: e.message || 'No se pudo actualizar el plan' });
  }
};

export const cambiarPrecio = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { id } = req.params;
    const { precio, moneda = 'ARS', desde } = req.body;

    if (precio === undefined || precio === null || precio === '') {
      await t.rollback();
      return res.status(400).json({ error: 'Falta el precio' });
    }

    const plan = await Plan.findByPk(id, { transaction: t });
    if (!plan) {
      await t.rollback();
      return res.status(404).json({ error: 'Plan no encontrado' });
    }

    const ultimo = await getUltimoHistorial(plan.id);

    await PrecioHistorial.create(
      {
        plan_id: plan.id,
        precio_anterior: ultimo?.precio_nuevo ?? 0,
        precio_nuevo: Number(precio),
        moneda: (moneda || 'ARS').toUpperCase(),
        desde: desde ? new Date(desde) : new Date(),
      },
      { transaction: t }
    );

    await t.commit();

    const final = await getUltimoHistorial(plan.id);
    const precioActual = final?.precio_nuevo ?? null;

    res.json({
      id: plan.id,
      nombre: plan.nombre,
      descripcion: plan.descripcion,
      duracion_dias: plan.duracion_dias,
      activo: plan.activo,
      createdAt: plan.createdAt,
      updatedAt: plan.updatedAt,
      precio_actual: precioActual,
      precio: precioActual,
      moneda: final?.moneda ?? 'ARS',
    });
  } catch (e) {
    await t.rollback();
    console.error('planes.cambiarPrecio error:', e);
    res.status(500).json({ error: e.message || 'No se pudo cambiar el precio' });
  }
};

export const eliminar = async (req, res) => {
  try {
    const { id } = req.params;
    const plan = await Plan.findByPk(id);
    if (!plan) return res.status(404).json({ error: 'Plan no encontrado' });
    await plan.destroy();
    res.json({ ok: true });
  } catch (e) {
    console.error('planes.eliminar error:', e);
    res.status(500).json({ error: e.message || 'No se pudo eliminar el plan' });
  }
};
