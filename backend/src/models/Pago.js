// backend/src/models/Pago.js
import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/sequelize.js';

export class Pago extends Model {}

Pago.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    alumno_id: {
      type: DataTypes.CHAR(36),
      allowNull: false,
    },
    monto: {
      type: DataTypes.DECIMAL(10,2),
      allowNull: false,
    },
    metodo: {
      type: DataTypes.STRING(40),
      allowNull: true,
    },
    fecha: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    concepto: {
      type: DataTypes.STRING(190),
      allowNull: true,
    },
  },
  {
    sequelize,
    modelName: 'Pago',
    tableName: 'pagos',
    timestamps: true,
    underscored: true,
  }
);
