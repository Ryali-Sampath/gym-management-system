import { Alumno, Membresia, Plan, Usuario, NotificacionProgramada } from '../models/index.js';
import { Op } from 'sequelize';
import { sendWhatsapp } from './whatsappService.js';

export const notifyPriceChange = async (planId, mensaje) => {
  const mems = await Membresia.findAll({ where: { plan_id: planId }, include: [ { model: Alumno, include: [Usuario] } ] });
  for (const m of mems) {
    const tel = m.Alumno?.Usuario?.telefono;
    if (tel) await sendWhatsapp(tel, mensaje);
  }
};
export const notifyPendingPayments = async (dias = 3) => {
  const hoy = new Date();
  const vencidas = await Membresia.findAll({
    where: { fecha_fin: { [Op.lt]: hoy }, estado: 'VENCIDA' },
    include: [ { model: Alumno, include: [Usuario, Plan] } ]
  });
  for (const mem of vencidas) {
    const tel = mem.Alumno?.Usuario?.telefono;
    if (tel) await sendWhatsapp(tel, `Hola! Tu membresía de ${mem.Plan?.nombre || ''} venció. ¿Deseás renovarla?`);
  }
};
export const processScheduled = async () => {
  const now = new Date();
  const pend = await NotificacionProgramada.findAll({ where: { enviada: false, enviar_en: { [Op.lte]: now } } });
  for (const n of pend) await n.update({ enviada: true });
};
