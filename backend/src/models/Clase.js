import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/sequelize.js';

export class Clase extends Model {}

Clase.init(
  {
    id: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
    nombre: { type: DataTypes.STRING(255), allowNull: false },
    // Fecha y hora de inicio de la clase
    fecha_hora: { type: DataTypes.DATE, allowNull: false },

    // Cupo máximo (null = sin límite)
    cupo_max: { type: DataTypes.INTEGER, allowNull: true },
    sin_limite: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },

    // Horas antes para permitir cancelar la reserva
    cancel_limit_horas: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 },
  },
  {
    sequelize,
    modelName: 'Clase',
    tableName: 'clases',
    timestamps: true, // usa created_at / updated_at si tu sequelize está con underscored
    underscored: true
  }
);
