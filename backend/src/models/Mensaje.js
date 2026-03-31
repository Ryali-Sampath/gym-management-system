import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/sequelize.js';

export class Mensaje extends Model {}

Mensaje.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    titulo: { type: DataTypes.STRING, allowNull: false },
    cuerpo: { type: DataTypes.TEXT, allowNull: false },
    publico: { type: DataTypes.BOOLEAN, defaultValue: true },
    destino_alumno_id: { type: DataTypes.UUID, allowNull: true },
  },
  {
    sequelize,
    modelName: 'Mensaje',
    tableName: 'mensajes',
    timestamps: true,
    underscored: true,
  }
);
