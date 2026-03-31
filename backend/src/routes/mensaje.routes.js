import { Router } from 'express';
import { authRequired } from '../middlewares/authMiddleware.js';
import { requireRole } from '../middlewares/roleMiddleware.js';
import { listar, crear } from '../controllers/mensajeController.js';
const r=Router();
r.get('/', authRequired, requireRole('ADMIN'), listar);
r.post('/', authRequired, requireRole('ADMIN'), crear);
export default r;
