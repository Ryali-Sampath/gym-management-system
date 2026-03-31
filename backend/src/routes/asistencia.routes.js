// backend/src/routes/asistencia.routes.js
import { Router } from 'express';
import { authRequired } from '../middlewares/authMiddleware.js';
import { requireRole } from '../middlewares/roleMiddleware.js';
import { listar, listarMias, marcar, actualizar, eliminar } from '../controllers/asistenciaController.js';

const r = Router();

// Alumno
r.get('/mias', authRequired, requireRole('ALUMNO'), listarMias);

// Admin / Coach
r.get('/', authRequired, requireRole('ADMIN', 'COACH'), listar);
r.post('/', authRequired, requireRole('ADMIN', 'COACH'), marcar);
r.put('/:id', authRequired, requireRole('ADMIN', 'COACH'), actualizar);
r.delete('/:id', authRequired, requireRole('ADMIN', 'COACH'), eliminar);

export default r;
