// backend/src/models/Asistencia.js
import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/sequelize.js';

export class Asistencia extends Model {}

Asistencia.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },

    alumno_id: { type: DataTypes.CHAR(36), allowNull: false },

    // fecha/hora del registro (puede venir del front o por defecto ahora)
    fecha: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },

    // campos que ya usa tu front:
    presente: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    nota: { type: DataTypes.TEXT, allowNull: true },
  },
  {
    sequelize,
    modelName: 'Asistencia',
    tableName: 'asistencias',
    underscored: true,

    // Solo queremos created_at. Evitamos updated_at porque no existe en tu tabla.
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: false,
  }
);
