// backend/src/models/index.js
import { sequelize } from '../config/sequelize.js';

import { Usuario } from './Usuario.js';
import { Alumno } from './Alumno.js';
import { Plan } from './Plan.js';
import { Membresia } from './Membresia.js';
import { Rutina } from './Rutina.js';
import { Ejercicio } from './Ejercicio.js';
import { RutinaDetalle } from './RutinaDetalle.js';
import { Pago } from './Pago.js';
import { Asistencia } from './Asistencia.js';
import { Mensaje } from './Mensaje.js';
import { Clase } from './Clase.js';
import { ReservaTurno } from './ReservaTurno.js';
import { PrecioHistorial } from './PrecioHistorial.js';
import { NotificacionProgramada } from './NotificacionProgramada.js';
import { Comunicacion } from './Comunicacion.js';
import { RutinaAsignacion } from './RutinaAsignacion.js';

// --- Relaciones base (con alias explícitos)
Usuario.hasOne(Alumno, { as: 'Alumno', foreignKey: 'usuario_id' });
Alumno.belongsTo(Usuario, { as: 'Usuario', foreignKey: 'usuario_id' });

Plan.hasMany(Membresia, { foreignKey: 'plan_id' });
Membresia.belongsTo(Plan, { foreignKey: 'plan_id' });

Alumno.hasMany(Membresia, { foreignKey: 'alumno_id' });
Membresia.belongsTo(Alumno, { foreignKey: 'alumno_id' });

// Rutinas (PERSONAL)
Alumno.hasMany(Rutina, { foreignKey: 'alumno_id' });
Rutina.belongsTo(Alumno, { foreignKey: 'alumno_id' });

// Detalles
Rutina.hasMany(RutinaDetalle, { foreignKey: 'rutina_id', as: 'Detalles', onDelete: 'CASCADE' });
RutinaDetalle.belongsTo(Rutina, { foreignKey: 'rutina_id' });

// Catálogo de ejercicios (opcional)
Ejercicio.hasMany(RutinaDetalle, { foreignKey: 'ejercicio_id' });
RutinaDetalle.belongsTo(Ejercicio, { foreignKey: 'ejercicio_id' });

Alumno.hasMany(Pago, { foreignKey: 'alumno_id' });
Pago.belongsTo(Alumno, { foreignKey: 'alumno_id' });

Alumno.hasMany(Asistencia, { foreignKey: 'alumno_id' });
Asistencia.belongsTo(Alumno, { foreignKey: 'alumno_id' });

// --- Clases y Reservas ---
Clase.hasMany(ReservaTurno, { as: 'Reservas', foreignKey: 'clase_id', onDelete: 'CASCADE' });
ReservaTurno.belongsTo(Clase, { foreignKey: 'clase_id' });

Alumno.hasMany(ReservaTurno, { as: 'Reservas', foreignKey: 'alumno_id', onDelete: 'CASCADE' });
ReservaTurno.belongsTo(Alumno, { foreignKey: 'alumno_id' });

Plan.hasMany(PrecioHistorial, { foreignKey: 'plan_id' });
PrecioHistorial.belongsTo(Plan, { foreignKey: 'plan_id' });

// Comunicaciones
Comunicacion.belongsTo(Alumno, { as: 'Alumno', foreignKey: 'alumno_id', constraints: false });
Alumno.hasMany(Comunicacion, { as: 'Comunicaciones', foreignKey: 'alumno_id', constraints: false });

// Asignaciones de rutinas GENERALES
Rutina.hasMany(RutinaAsignacion, { foreignKey: 'rutina_id', as: 'Asignaciones', onDelete: 'CASCADE' });
RutinaAsignacion.belongsTo(Rutina, { foreignKey: 'rutina_id' });
Alumno.hasMany(RutinaAsignacion, { foreignKey: 'alumno_id', as: 'RutinasAsignadas', onDelete: 'CASCADE' });
RutinaAsignacion.belongsTo(Alumno, { foreignKey: 'alumno_id' });

export {
  sequelize,
  Usuario,
  Alumno,
  Plan,
  Membresia,
  Rutina,
  Ejercicio,
  RutinaDetalle,
  Pago,
  Asistencia,
  Mensaje,
  Clase,
  ReservaTurno,
  PrecioHistorial,
  NotificacionProgramada,
  Comunicacion,
  RutinaAsignacion,
};
