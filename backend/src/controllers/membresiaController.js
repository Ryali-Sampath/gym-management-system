// backend/src/controllers/membresiaController.js
import {
  sequelize,
  Membresia,
  Plan,
  Alumno,
  PrecioHistorial,
  Usuario,
} from '../models/index.js';

async function getUltimoHistorial(planId) {
  return await PrecioHistorial.findOne({
    where: { plan_id: planId },
    order: [['desde', 'DESC']],
  });
}

export const listar = async (_req, res) => {
  try {
    const rows = await Membresia.findAll({
      order: [['created_at', 'DESC']],
      include: [
        {
          model: Alumno,
          required: true,
          include: [
            {
              model: Usuario,
              as: 'Usuario', // 👈 alias obligatorio
              attributes: ['id', 'nombre', 'email', 'telefono', 'rol', 'activo', 'created_at', 'updated_at'],
            },
          ],
        },
        {
          model: Plan,
          required: true,
          include: [
            {
              model: PrecioHistorial,
              required: false,
              separate: true,
              limit: 1,
              order: [['desde', 'DESC']],
            },
          ],
        },
      ],
    });

    const data = rows.map((m) => {
      const j = m.toJSON();
      const histArr = j.Plan?.PrecioHistorials || [];
      const ultimo = Array.isArray(histArr) && histArr.length ? histArr[0] : null;

      return {
        id: j.id,
        Alumno: j.Alumno || null,
        Plan: j.Plan
          ? {
              id: j.Plan.id,
              nombre: j.Plan.nombre,
              duracion_dias: j.Plan.duracion_dias,
              activo: j.Plan.activo,
              precio_actual: ultimo?.precio_nuevo ?? null,
              moneda: ultimo?.moneda ?? 'ARS',
            }
          : null,
        fecha_inicio: j.fecha_inicio,
        fecha_fin: j.fecha_fin,
        estado: j.estado,
        createdAt: j.created_at,
        updatedAt: j.updated_at,
      };
    });

    res.json(data);
  } catch (e) {
    console.error('membresias.listar error:', e);
    res.status(500).json({ error: e.message || 'Error listando membresías' });
  }
};

export const crear = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { alumno_id, plan_id, fecha_inicio, fecha_fin } = req.body;
    if (!alumno_id || !plan_id || !fecha_inicio) {
      await t.rollback();
      return res.status(400).json({ error: 'Faltan datos: alumno_id, plan_id, fecha_inicio' });
    }

    const plan = await Plan.findByPk(plan_id, { transaction: t });
    if (!plan) {
      await t.rollback();
      return res.status(404).json({ error: 'Plan no encontrado' });
    }

    const iniDate = new Date(fecha_inicio + 'T00:00:00');
    let finCalc = fecha_fin ? new Date(fecha_fin + 'T00:00:00') : null;

    if (!finCalc) {
      if (plan.duracion_dias && Number(plan.duracion_dias) > 0) {
        const tmp = new Date(iniDate);
        tmp.setDate(tmp.getDate() + Number(plan.duracion_dias) - 1);
        finCalc = tmp;
      } else {
        finCalc = iniDate;
      }
    }

    const row = await Membresia.create(
      { alumno_id, plan_id, fecha_inicio: iniDate, fecha_fin: finCalc, estado: 'ACTIVA' },
      { transaction: t }
    );
    await t.commit();

    const [alumno, ultimo] = await Promise.all([
      Alumno.findByPk(alumno_id, {
        include: [
          {
            model: Usuario,
            as: 'Usuario', // 👈 alias obligatorio
            attributes: ['id', 'nombre', 'email', 'telefono', 'rol', 'activo', 'created_at', 'updated_at'],
          },
        ],
      }),
      getUltimoHistorial(plan.id),
    ]);

    res.status(201).json({
      id: row.id,
      Alumno: alumno || null,
      Plan: {
        id: plan.id,
        nombre: plan.nombre,
        duracion_dias: plan.duracion_dias,
        activo: plan.activo,
        precio_actual: ultimo?.precio_nuevo ?? null,
        moneda: ultimo?.moneda ?? 'ARS',
      },
      fecha_inicio: row.fecha_inicio,
      fecha_fin: row.fecha_fin,
      estado: row.estado,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    });
  } catch (e) {
    await t.rollback();
    console.error('membresias.crear error:', e);
    res.status(500).json({ error: e.message || 'No se pudo crear la membresía' });
  }
};

export const actualizar = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { id } = req.params;
    const { alumno_id, plan_id, fecha_inicio, fecha_fin, estado } = req.body;

    const m = async () => await Membresia.findByPk(id, { transaction: t });
    const mem = await m();
    if (!mem) {
      await t.rollback();
      return res.status(404).json({ error: 'Membresía no encontrada' });
    }

    let newInicio =
      fecha_inicio !== undefined ? (fecha_inicio ? new Date(fecha_inicio + 'T00:00:00') : null) : mem.fecha_inicio;
    let newFin = fecha_fin !== undefined ? (fecha_fin ? new Date(fecha_fin + 'T00:00:00') : null) : mem.fecha_fin;

    if (plan_id && plan_id !== mem.plan_id) {
      const nuevoPlan = await Plan.findByPk(plan_id, { transaction: t });
      if (!nuevoPlan) {
        await t.rollback();
        return res.status(404).json({ error: 'Plan no encontrado' });
      }
      if ((fecha_fin === undefined || fecha_fin === null) && nuevoPlan.duracion_dias && newInicio) {
        const tmp = new Date(newInicio);
        tmp.setDate(tmp.getDate() + Number(nuevoPlan.duracion_dias) - 1);
        newFin = tmp;
      }
      mem.plan_id = plan_id;
    }

    if (alumno_id !== undefined) mem.alumno_id = alumno_id;
    if (newInicio !== undefined) mem.fecha_inicio = newInicio;
    if (newFin !== undefined) mem.fecha_fin = newFin;
    if (estado !== undefined) mem.estado = estado;

    await mem.save({ transaction: t });
    await t.commit();

    const [plan, alumno, ultimo] = await Promise.all([
      Plan.findByPk(mem.plan_id),
      Alumno.findByPk(mem.alumno_id, {
        include: [
          {
            model: Usuario,
            as: 'Usuario', // 👈 alias obligatorio
            attributes: ['id', 'nombre', 'email', 'telefono', 'rol', 'activo', 'created_at', 'updated_at'],
          },
        ],
      }),
      getUltimoHistorial(mem.plan_id),
    ]);

    res.json({
      id: mem.id,
      Alumno: alumno || null,
      Plan: plan
        ? {
            id: plan.id,
            nombre: plan.nombre,
            duracion_dias: plan.duracion_dias,
            activo: plan.activo,
            precio_actual: ultimo?.precio_nuevo ?? null,
            moneda: ultimo?.moneda ?? 'ARS',
          }
        : null,
      fecha_inicio: mem.fecha_inicio,
      fecha_fin: mem.fecha_fin,
      estado: mem.estado,
      createdAt: mem.created_at,
      updatedAt: mem.updated_at,
    });
  } catch (e) {
    await t.rollback();
    console.error('membresias.actualizar error:', e);
    res.status(500).json({ error: e.message || 'No se pudo actualizar la membresía' });
  }
};

export const eliminar = async (req, res) => {
  try {
    const { id } = req.params;
    const m = await Membresia.findByPk(id);
    if (!m) return res.status(404).json({ error: 'Membresía no encontrada' });
    await m.destroy();
    res.json({ ok: true });
  } catch (e) {
    console.error('membresias.eliminar error:', e);
    res.status(500).json({ error: e.message || 'No se pudo eliminar la membresía' });
  }
};
