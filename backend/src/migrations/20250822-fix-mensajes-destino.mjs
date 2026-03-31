// src/migrations/20250822-fix-mensajes-destino.mjs
export async function up({ context: qi, Sequelize }) {
  // 1) Remover constraint si existe
  //    (si el nombre exacto difiere, usá el que muestre SHOW CREATE TABLE mensajes)
  try {
    await qi.removeConstraint('mensajes', 'fk_mensajes_destino');
  } catch (e) {
    // si no existe, seguimos
  }

  // 2) Cambiar la columna (ej: asegurar UUID nullable)
  await qi.changeColumn('mensajes', 'destino_alumno_id', {
    type: Sequelize.UUID,     // mapea a CHAR(36)
    allowNull: true
  });

  // 3) Volver a crear la FK con políticas claras
  await qi.addConstraint('mensajes', {
    fields: ['destino_alumno_id'],
    type: 'foreign key',
    name: 'fk_mensajes_destino',
    references: { table: 'alumnos', field: 'id' },
    onUpdate: 'CASCADE',
    onDelete: 'SET NULL'
  });
}

export async function down({ context: qi, Sequelize }) {
  // Revertir si fuese necesario (ejemplo: volver a BINARY, etc.)
  try {
    await qi.removeConstraint('mensajes', 'fk_mensajes_destino');
  } catch (e) {}
  await qi.changeColumn('mensajes', 'destino_alumno_id', {
    type: Sequelize.STRING(36), // o el tipo anterior que tenías
    allowNull: true
  });
  // (Recrear la FK si existía con sus atributos previos)
}
