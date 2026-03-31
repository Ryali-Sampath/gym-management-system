// backend/src/routes/clases.routes.js
import { Router } from 'express';
import { authRequired } from '../middlewares/authMiddleware.js';
import { requireRole } from '../middlewares/roleMiddleware.js';
import {
  listar,
  reservar,
  cancelarReserva,
  misReservas,
  crear,
  actualizar,
  eliminar,
} from '../controllers/claseController.js';

const r = Router();

// Listado (logueados)
r.get('/', authRequired, listar);

// Alumno
r.post('/:id/reservar', authRequired, requireRole('ALUMNO'), reservar);
r.delete('/:id/reservar', authRequired, requireRole('ALUMNO'), cancelarReserva);
r.get('/mis-reservas', authRequired, requireRole('ALUMNO'), misReservas);

// Admin / Coach
r.post('/', authRequired, requireRole('ADMIN', 'COACH'), crear);
r.put('/:id', authRequired, requireRole('ADMIN', 'COACH'), actualizar);
r.delete('/:id', authRequired, requireRole('ADMIN', 'COACH'), eliminar);

export default r;
