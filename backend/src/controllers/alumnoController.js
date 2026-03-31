// backend/src/controllers/alumnoController.js
import { Alumno, Usuario } from '../models/index.js';
import { includeUserPublic } from '../utils/includeUserPublic.js';

/** Normaliza "dd/mm/aaaa" o "aaaa-mm-dd" a "aaaa-mm-dd" (DATEONLY) */
function normFecha(val) {
  if (!val) return null;
  const s = String(val).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  const m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (m) {
    const [, d, mo, y] = m;
    return `${y}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  }
  return s;
}

export const listar = async (_req, res) => {
  try {
    const rows = await Alumno.findAll({
      include: [includeUserPublic],
      order: [['created_at', 'DESC']],
    });
    const data = rows.map(r => {
      const j = r.toJSON();
      return { ...j, fecha_nacimiento: j.fecha_nac ?? null };
    });
    res.json(data);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message || 'Error' });
  }
};

export const obtener = async (req, res) => {
  try {
    const { id } = req.params;
    const r = await Alumno.findByPk(id, { include: [includeUserPublic] });
    if (!r) return res.status(404).json({ error: 'Alumno no encontrado' });
    const j = r.toJSON();
    j.fecha_nacimiento = j.fecha_nac ?? null;
    res.json(j);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message || 'Error' });
  }
};

/** Registro desde ADMIN (auth + rol ADMIN) */
export const crear = async (req, res) => {
  try {
    const { nombre, email, telefono, fecha_nacimiento, notas, password } = req.body;

    if (!password || String(password).length < 6) {
      return res.status(400).json({ error: 'La contraseña debe tener al menos 6 caracteres' });
    }
    const exists = await Usuario.findOne({ where: { email } });
    if (exists) return res.status(400).json({ error: 'Email ya registrado' });

    const bcrypt = (await import('bcryptjs')).default;
    const hash = await bcrypt.hash(String(password), Number(process.env.HASH_ROUNDS || 10));

    const u = await Usuario.create({ nombre, email, telefono, password: hash, rol: 'ALUMNO' });
    const a = await Alumno.create({
      usuario_id: u.id,
      fecha_nac: normFecha(fecha_nacimiento),
      notas: notas ?? null,
    });

    const j = a.toJSON();
    j.fecha_nacimiento = j.fecha_nac ?? null;

    res.status(201).json({
      alumno: j,
      usuario: { id: u.id, nombre: u.nombre, email: u.email, telefono: u.telefono, rol: u.rol },
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message || 'Error al crear alumno' });
  }
};

/** Registro público (sin auth) para que un alumno se auto-registre */
export const registerPublic = async (req, res) => {
  try {
    const { nombre, email, telefono, fecha_nacimiento, notas, password, password2 } = req.body;

    if (!nombre || !email || !password)
      return res.status(400).json({ error: 'Faltan campos obligatorios' });
    if (String(password).length < 6)
      return res.status(400).json({ error: 'La contraseña debe tener al menos 6 caracteres' });
    if (password !== password2)
      return res.status(400).json({ error: 'Las contraseñas no coinciden' });

    const exists = await Usuario.findOne({ where: { email } });
    if (exists) return res.status(400).json({ error: 'Email ya registrado' });

    const bcrypt = (await import('bcryptjs')).default;
    const hash = await bcrypt.hash(String(password), Number(process.env.HASH_ROUNDS || 10));

    const u = await Usuario.create({ nombre, email, telefono, password: hash, rol: 'ALUMNO' });
    const a = await Alumno.create({
      usuario_id: u.id,
      fecha_nac: normFecha(fecha_nacimiento),
      notas: notas ?? null,
    });

    const j = a.toJSON();
    j.fecha_nacimiento = j.fecha_nac ?? null;

    res.status(201).json({ ok: true, alumno: j });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message || 'No se pudo registrar' });
  }
};

export const actualizar = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, email, telefono, fecha_nacimiento, notas, activo } = req.body;

    const a = await Alumno.findByPk(id, { include: [Usuario] });
    if (!a) return res.status(404).json({ error: 'Alumno no encontrado' });

    await a.update({
      fecha_nac: fecha_nacimiento ? normFecha(fecha_nacimiento) : a.fecha_nac,
      notas: notas ?? a.notas,
    });

    if (a.Usuario) {
      await a.Usuario.update({
        nombre: nombre ?? a.Usuario.nombre,
        email: email ?? a.Usuario.email,
        telefono: telefono ?? a.Usuario.telefono,
        activo: typeof activo === 'boolean' ? activo : a.Usuario.activo,
      });
    }

    const r = await Alumno.findByPk(id, { include: [includeUserPublic] });
    const j = r.toJSON();
    j.fecha_nacimiento = j.fecha_nac ?? null;

    res.json(j);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message || 'Error al actualizar alumno' });
  }
};

export const eliminar = async (req, res) => {
  try {
    const { id } = req.params;
    const a = await Alumno.findByPk(id, { include: [Usuario] });
    if (!a) return res.status(404).json({ error: 'Alumno no encontrado' });

    // Si necesitás borrar el usuario asociado: await a.Usuario?.destroy();
    await a.destroy();

    res.json({ ok: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message || 'Error al eliminar alumno' });
  }
};
