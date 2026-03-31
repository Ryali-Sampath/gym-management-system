import { Router } from 'express';
import { authRequired } from '../middlewares/authMiddleware.js';
import { requireRole } from '../middlewares/roleMiddleware.js';
import {
  listarRutinas,
  obtenerRutina,
  crearRutina,
  actualizarRutina,
  eliminarRutina,
  listarDetalles,
  agregarDetalle,
  actualizarDetalle,
  eliminarDetalle,
  upsertDetallesBulk,
  // 👇 nuevos
  asignarRutinaGeneral,
  desasignarRutinaGeneral,
  listarAsignadas,
} from '../controllers/rutinaController.js';

const r = Router();

// ------------------ Rutinas ------------------
r.get('/',            authRequired, listarRutinas);                  // ?alumno_id=... | ?tipo=GENERAL|PERSONAL
r.get('/:id',         authRequired, obtenerRutina);
r.post('/',           authRequired, requireRole('ADMIN'), crearRutina);
r.put('/:id',         authRequired, requireRole('ADMIN'), actualizarRutina);
r.delete('/:id',      authRequired, requireRole('ADMIN'), eliminarRutina);

// ---------------- Detalles (ejercicios) ------
r.get('/:id/detalles',               authRequired, listarDetalles);
r.post('/:id/detalles',              authRequired, requireRole('ADMIN'), agregarDetalle);
r.put('/:id/detalles/:detalleId',    authRequired, requireRole('ADMIN'), actualizarDetalle);
r.delete('/:id/detalles/:detalleId', authRequired, requireRole('ADMIN'), eliminarDetalle);

// Bulk por día
r.post('/:id/detalles/bulk',         authRequired, requireRole('ADMIN'), upsertDetallesBulk);

// ------------- Asignaciones (generales) -----
r.get('/asignadas/list', authRequired, listarAsignadas); // ?alumno_id=...
r.post('/asignar',       authRequired, requireRole('ADMIN'), asignarRutinaGeneral);
r.delete('/asignar',     authRequired, requireRole('ADMIN'), desasignarRutinaGeneral);

export default r;
