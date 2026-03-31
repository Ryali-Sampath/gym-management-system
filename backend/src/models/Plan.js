// src/models/Plan.js
import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/sequelize.js';

export class Plan extends Model {}

Plan.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },

    nombre: {
      type: DataTypes.STRING(120),
      allowNull: false,
    },

    descripcion: {
      type: DataTypes.TEXT,
      allowNull: true,
    },

    // duración en días del plan (puede ser null si es “indefinido”)
    duracion_dias: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },

    activo: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },

    // timestamps mapeados a snake_case de la DB
    createdAt: { type: DataTypes.DATE, field: 'created_at' },
    updatedAt: { type: DataTypes.DATE, field: 'updated_at' },
  },
  {
    sequelize,
    modelName: 'Plan',
    tableName: 'planes',
    underscored: true,
    timestamps: true,
  }
);

export default Plan;
