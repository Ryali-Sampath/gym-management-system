// backend/src/controllers/comunicacionesController.js
import { Op } from 'sequelize';
import { Comunicacion, Alumno, Usuario } from '../models/index.js';
import { sendWhatsAppText } from '../services/whatsappService.js';

function normalizePhone(phone) {
  if (!phone) return null;
  let p = String(phone).replace(/\D/g, '');
  if (p.startsWith('00')) p = p.slice(2);
  if (p.startsWith('54')) return '+' + p;
  if (p.length >= 10 && !p.startsWith('54')) return '+54' + p;
  if (!p.startsWith('+')) p = '+' + p;
  return p;
}

export async function listar(_req, res) {
  const rows = await Comunicacion.findAll({
    order: [['created_at', 'DESC']],
    include: [
      // OJO: en modelos definiste as: 'Alumno' en Comunicacion.belongsTo(Alumno, { as: 'Alumno', ... })
      { model: Alumno, as: 'Alumno', include: [Usuario] },
    ],
  });
  res.json(rows);
}

export async function enviar(req, res) {
  const { texto, alumno_id, todos, programar, alcance } = req.body;
  if (!texto) return res.status(400).json({ error: 'Falta texto' });
  const isProgramado = !!programar;

  if (alcance === 'CUMPLE') {
    const row = await Comunicacion.create({
      alcance: 'CUMPLE',
      canal: 'WHATSAPP',
      contenido: texto,
      programado_para: programar || null,
      estado: isProgramado ? 'PROGRAMADO' : 'PENDIENTE',
    });
    return res.json(row);
  }

  let targetAlumnos = [];
  if (todos) {
    targetAlumnos = await Alumno.findAll({ include: [Usuario] });
  } else if (alumno_id) {
    const a = await Alumno.findByPk(alumno_id, { include: [Usuario] });
    if (!a) return res.status(404).json({ error: 'Alumno no encontrado' });
    targetAlumnos = [a];
  } else {
    return res.status(400).json({ error: 'Falta alumno_id o todos=true o alcance=CUMPLE' });
  }

  if (isProgramado) {
    const rows = await Promise.all(
      targetAlumnos.map((a) =>
        Comunicacion.create({
          alumno_id: a.id,
          alcance: todos ? 'GLOBAL' : 'INDIVIDUAL',
          canal: 'WHATSAPP',
          contenido: texto,
          programado_para: programar,
          estado: 'PROGRAMADO',
        })
      )
    );
    return res.json(rows);
  }

  const resultados = [];
  for (const a of targetAlumnos) {
    const phone = normalizePhone(a?.Usuario?.telefono);
    const rec = await Comunicacion.create({
      alumno_id: a.id,
      alcance: todos ? 'GLOBAL' : 'INDIVIDUAL',
      canal: 'WHATSAPP',
      contenido: texto,
      estado: 'PENDIENTE',
    });
    try {
      if (!phone) throw new Error('Alumno sin teléfono válido');
      const s = await sendWhatsAppText({ to: phone, text: texto });
      rec.estado = 'ENVIADO';
      rec.proveedor = s.provider;
      rec.proveedor_msg_id = s.id;
      rec.enviado_at = new Date();
      await rec.save();
      resultados.push({ ok: true, id: rec.id });
    } catch (e) {
      rec.estado = 'ERROR';
      rec.error = e.message;
      await rec.save();
      resultados.push({ ok: false, id: rec.id, error: e.message });
    }
  }

  res.json({ enviados: resultados });
}
