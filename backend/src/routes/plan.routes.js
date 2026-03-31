// backend/src/routes/plan.routes.js
import { Router } from 'express';
import { authRequired } from '../middlewares/authMiddleware.js';
import { requireRole } from '../middlewares/roleMiddleware.js';

import {
  listar,
  crear,
  actualizar,
  eliminar,
  cambiarPrecio, // 👈 endpoint dedicado
} from '../controllers/planController.js';

const r = Router();

// listado: cualquier usuario autenticado
r.get('/', authRequired, listar);

// ABM: sólo ADMIN
r.post('/', authRequired, requireRole('ADMIN'), crear);
r.put('/:id', authRequired, requireRole('ADMIN'), actualizar);
r.patch('/:id/precio', authRequired, requireRole('ADMIN'), cambiarPrecio);
r.delete('/:id', authRequired, requireRole('ADMIN'), eliminar);

export default r;
