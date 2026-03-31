import { Router } from 'express'
import * as ctrl from '../controllers/comunicacionesController.js'
import { authRequired, isAdmin } from '../middlewares/authMiddleware.js';
const router = Router()

router.get('/', authRequired, isAdmin, ctrl.listar)
router.post('/enviar', authRequired, isAdmin, ctrl.enviar)

export default router
