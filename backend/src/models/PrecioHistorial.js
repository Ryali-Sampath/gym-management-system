import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/sequelize.js';

export class PrecioHistorial extends Model {}

PrecioHistorial.init(
  {
    id: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4 },

    plan_id: {
      type: DataTypes.CHAR(36),
      allowNull: false,
    },

    precio_anterior: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
    },

    precio_nuevo: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
    },

    moneda: {
      type: DataTypes.STRING(3),
      allowNull: false,
      defaultValue: 'ARS',
    },

    // atributo JS "desde" <-> columna SQL "fecha_cambio"
    desde: {
      type: DataTypes.DATE,
      allowNull: false,
      field: 'fecha_cambio',
      defaultValue: DataTypes.NOW,
    },
  },
  {
    sequelize,
    tableName: 'precio_historial',
    modelName: 'PrecioHistorial',
    underscored: true,
    timestamps: true, // created_at / updated_at
  }
);
