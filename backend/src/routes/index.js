import { Router } from 'express';

// ——— rutas existentes ———
import adminRoutes from './admin.routes.js';
import alumnoRoutes from './alumno.routes.js';
import asistenciaRoutes from './asistencia.routes.js';
import authRoutes from './auth.routes.js';
import comunicacionesRoutes from './comunicaciones.routes.js';
import membresiaRoutes from './membresia.routes.js';
import mensajeRoutes from './mensaje.routes.js';
import pagoRoutes from './pago.routes.js';
import planRoutes from './plan.routes.js';
import rutinaRoutes from './rutina.routes.js';

// ——— NUEVAS rutas de Clases/Turnos ———
import claseRoutes from './clase.routes.js';
import turnosRoutes from './turno.routes.js';

const router = Router();

/**
 * IMPORTANTE:
 * app.js monta este router en app.use('/api', router)
 * Por eso acá NO volvemos a anteponer '/api'.
 */
router.use('/admin', adminRoutes);
router.use('/alumnos', alumnoRoutes);
router.use('/asistencias', asistenciaRoutes);
router.use('/auth', authRoutes);
router.use('/comunicaciones', comunicacionesRoutes);
router.use('/membresias', membresiaRoutes);
router.use('/mensajes', mensajeRoutes);
router.use('/pagos', pagoRoutes);
router.use('/planes', planRoutes);
router.use('/rutinas', rutinaRoutes);

// ——— NUEVO ———
router.use('/clases', claseRoutes);
router.use('/turnos', turnosRoutes);

export default router;
