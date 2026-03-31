// backend/src/routes/alumno.routes.js
import { Router } from 'express';
import { authRequired } from '../middlewares/authMiddleware.js';
import { requireRole } from '../middlewares/roleMiddleware.js';
import {
  listar,
  obtener,
  crear,
  actualizar,
  eliminar,
  registerPublic,
} from '../controllers/alumnoController.js';

const r = Router();

/** Registro público (sin auth) para auto-registro de alumnos */
r.post('/register', registerPublic);               // /api/alumnos/register (público)

// Rutas protegidas (panel admin)
r.get('/', authRequired, listar);
r.get('/:id', authRequired, obtener);
r.post('/', authRequired, requireRole('ADMIN'), crear);
r.put('/:id', authRequired, requireRole('ADMIN'), actualizar);
r.delete('/:id', authRequired, requireRole('ADMIN'), eliminar);

export default r;
