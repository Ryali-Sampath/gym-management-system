import { Router } from 'express';
import { register, login, me } from '../controllers/authController.js';
import { authRequired } from '../middlewares/authMiddleware.js';
import { Usuario } from '../models/index.js';

const r = Router();

// Login
r.post('/login', login);

// Registro unificado (público y desde admin)
r.post('/register', register);
r.post('/register-alumno', register); // alias para compatibilidad con front

// Who am I
r.get('/me', authRequired, async (req, res) => {
  try {
    const u = await Usuario.findByPk(req.user.id, {
      attributes: ['id', 'nombre', 'email', 'rol', 'activo', 'created_at', 'updated_at'],
    });
    if (!u) return res.status(404).json({ error: 'Usuario no encontrado' });
    res.json(u);
  } catch (e) {
    res.status(500).json({ error: 'Error al obtener usuario' });
  }
});

export default r;
