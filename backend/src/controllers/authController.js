import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { sequelize, Usuario, Alumno } from '../models/index.js';

const JWT_SECRET  = process.env.JWT_SECRET  || 'dev-secret';
const JWT_EXPIRES = process.env.JWT_EXPIRES || '7d'; // ej: '7d', '12h'

function issueToken(payload) {
  return jwt.sign(
    payload,
    JWT_SECRET,
    JWT_EXPIRES ? { expiresIn: JWT_EXPIRES } : undefined
  );
}

// Normaliza "dd/mm/aaaa" -> "aaaa-mm-dd" y deja pasar "aaaa-mm-dd"
function normFecha(val) {
  if (!val) return null;
  const s = String(val).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  const m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (m) {
    const [_, d, mo, y] = m;
    return `${y}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  }
  return s;
}

export const login = async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ error: 'Email y contraseña requeridos' });
    }

    const user = await Usuario.findOne({ where: { email } });
    if (!user) return res.status(400).json({ error: 'Credenciales inválidas' });

    // Soporta password en campo "password" o "pass_hash"
    const hash = user.password || user.pass_hash || '';
    const ok = await bcrypt.compare(password, hash);
    if (!ok) return res.status(400).json({ error: 'Credenciales inválidas' });

    const token = issueToken({ id: user.id, rol: user.rol, email: user.email });

    return res.json({
      token,
      usuario: {
        id: user.id,
        nombre: user.nombre,
        rol: user.rol,
        email: user.email,
      },
    });
  } catch (err) {
    console.error('❌ Error en login:', err);
    return res.status(500).json({ error: 'Error en el servidor' });
  }
};

export const me = async (req, res) => {
  try {
    const { id } = req.user || {};
    if (!id) return res.status(401).json({ error: 'No autenticado' });

    const u = await Usuario.findByPk(id, {
      attributes: ['id', 'nombre', 'email', 'telefono', 'rol', 'activo'],
      include: [
        {
          model: Alumno,
          as: 'Alumno',
          attributes: [
            'id',
            'usuario_id',
            'fecha_nac',
            'sexo',
            'altura_cm',
            'peso_kg',
            'notas',
            'created_at',
            'updated_at',
          ],
        },
      ],
    });

    if (!u) return res.status(404).json({ error: 'Usuario no encontrado' });
    return res.json(u);
  } catch (err) {
    console.error('❌ Error en /me:', err);
    return res.status(500).json({ error: 'Error en el servidor' });
  }
};

/**
 * Registro unificado de ALUMNO (público y desde admin)
 * Crea Usuario(rol=ALUMNO) + Alumno en una transacción.
 * Path usado: POST /api/auth/register  y  POST /api/auth/register-alumno
 */
export const registerAlumno = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const {
      nombre,
      email,
      telefono,
      password,
      repetirPassword, // opcional (si lo manda el front)
      fecha_nacimiento,
      notas,
    } = req.body || {};

    if (!nombre || !email || !password) {
      await t.rollback();
      return res.status(400).json({ error: 'Nombre, email y contraseña son requeridos' });
    }
    if (String(password).length < 6) {
      await t.rollback();
      return res.status(400).json({ error: 'La contraseña debe tener al menos 6 caracteres' });
    }
    if (repetirPassword && password !== repetirPassword) {
      await t.rollback();
      return res.status(400).json({ error: 'Las contraseñas no coinciden' });
    }

    const exists = await Usuario.findOne({ where: { email }, transaction: t });
    if (exists) {
      await t.rollback();
      return res.status(400).json({ error: 'El email ya está registrado' });
    }

    const hash = await bcrypt.hash(password, Number(process.env.HASH_ROUNDS || 10));

    // Usuario con rol forzado a ALUMNO
    const newUser = await Usuario.create({
      nombre: nombre.trim(),
      email: email.trim().toLowerCase(),
      telefono: telefono || null,
      password: hash,
      rol: 'ALUMNO',
      activo: true,
    }, { transaction: t });

    // Ficha Alumno
    const alumno = await Alumno.create({
      usuario_id: newUser.id,
      fecha_nac: normFecha(fecha_nacimiento),
      notas: notas || null,
    }, { transaction: t });

    await t.commit();

    // Devolver el alumno con el Usuario incluido (sirve para refrescar grilla)
    const out = await Alumno.findByPk(alumno.id, {
      include: [{ model: Usuario, as: 'Usuario', attributes: ['id','nombre','email','telefono','rol'] }]
    });

    return res.status(201).json(out);
  } catch (err) {
    await t.rollback();
    console.error('❌ Error en registerAlumno:', err);
    return res.status(500).json({ error: 'Error en el servidor' });
  }
};

// ✅ Alias para mantener compatibilidad con rutas que importan { register, login }
export { registerAlumno as register };
