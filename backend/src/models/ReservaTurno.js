import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/sequelize.js';

export class ReservaTurno extends Model {}

ReservaTurno.init(
  {
    id: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
    clase_id: { type: DataTypes.UUID, allowNull: false },
    alumno_id: { type: DataTypes.UUID, allowNull: false },
    estado: {
      type: DataTypes.ENUM('RESERVADO', 'CANCELADO', 'ASISTIDO'),
      allowNull: false,
      defaultValue: 'RESERVADO',
    },
  },
  {
    sequelize,
    modelName: 'ReservaTurno',
    tableName: 'reservas_turno',
    timestamps: true,
    underscored: true,
  }
);
