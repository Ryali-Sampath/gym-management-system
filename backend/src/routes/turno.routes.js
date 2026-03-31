// backend/src/routes/turno.routes.js
import { Router } from 'express';
import { authRequired } from '../middlewares/authMiddleware.js';
import { requireRole } from '../middlewares/roleMiddleware.js';
import { reservarTurno, cancelarReserva, listarReservas } from '../controllers/turnoController.js';

const r = Router();

// crear reserva (admin)
r.post('/reservas', authRequired, requireRole('ADMIN', 'COACH'), reservarTurno);

// cancelar reserva por ID (admin SIEMPRE permitido)
r.post('/reservas/:id/cancel', authRequired, requireRole('ADMIN', 'COACH'), cancelarReserva);

// listar reservas
r.get('/reservas', authRequired, requireRole('ADMIN', 'COACH'), listarReservas);

export default r;
