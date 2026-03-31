// src/routes/pago.routes.js
import { Router } from 'express';
import { authRequired } from '../middlewares/authMiddleware.js';
import { requireRole } from '../middlewares/roleMiddleware.js';
import { listar, crear, eliminar } from '../controllers/pagoController.js';

const r = Router();

r.get('/', authRequired, listar);
r.post('/', authRequired, requireRole('ADMIN'), crear);
r.delete('/:id', authRequired, requireRole('ADMIN'), eliminar);

export default r;
