import { Router } from 'express';
import { authRequired } from '../middlewares/authMiddleware.js';
import { requireRole } from '../middlewares/roleMiddleware.js';
import { stats } from '../controllers/adminController.js';
const r=Router();
r.get('/stats', authRequired, requireRole('ADMIN'), stats);
export default r;
