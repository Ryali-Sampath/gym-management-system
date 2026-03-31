import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/sequelize.js';

export class NotificacionProgramada extends Model {}

NotificacionProgramada.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    titulo: { type: DataTypes.STRING, allowNull: false },
    cuerpo: { type: DataTypes.TEXT, allowNull: false },
    enviar_en: { type: DataTypes.DATE, allowNull: false },
    destino_alumno_id: { type: DataTypes.UUID, allowNull: true },
    enviada: { type: DataTypes.BOOLEAN, defaultValue: false },
  },
  {
    sequelize,
    modelName: 'NotificacionProgramada',
    tableName: 'notificaciones_programadas',
    timestamps: true,
    underscored: true,
  }
);
