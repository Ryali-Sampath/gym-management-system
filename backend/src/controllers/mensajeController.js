// backend/src/controllers/mensajeController.js
import { Mensaje, Alumno, Usuario } from '../models/index.js';
import { sendWhatsapp } from '../services/whatsappService.js';

export const listar = async (_req, res) => {
  const data = await Mensaje.findAll({
    order: [['created_at', 'DESC']],
    attributes: { include: [['created_at', 'createdAt'], ['updated_at', 'updatedAt']] },
  });
  res.json(data);
};

export const crear = async (req, res) => {
  const { titulo, cuerpo, publico = true, destino_alumno_id = null, enviarWhats = false, telefono = null } = req.body;

  const m = await Mensaje.create({ titulo, cuerpo, publico, destino_alumno_id });

  if (enviarWhats) {
    let to = telefono;
    if (!to && destino_alumno_id) {
      const a = await Alumno.findByPk(destino_alumno_id, { include: [Usuario] });
      to = a?.Usuario?.telefono || null;
    }
    if (to) await sendWhatsapp(to, cuerpo);
  }

  res.status(201).json(m);
};
