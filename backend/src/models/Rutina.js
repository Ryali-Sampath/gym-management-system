// backend/src/models/Rutina.js
import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/sequelize.js';

export class Rutina extends Model {}

Rutina.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    alumno_id: { type: DataTypes.CHAR(36), allowNull: true }, // GENERAL => null
    nombre: { type: DataTypes.STRING, allowNull: false },
    objetivo: { type: DataTypes.STRING, allowNull: true },
    notas: { type: DataTypes.TEXT, allowNull: true },
    tipo: {
      type: DataTypes.ENUM('GENERAL', 'PERSONAL'),
      allowNull: false,
      defaultValue: 'PERSONAL',
    },
    activa: { type: DataTypes.BOOLEAN, defaultValue: true },
  },
  {
    sequelize,
    modelName: 'Rutina',
    tableName: 'rutinas',
    underscored: true,        // created_at / updated_at ya existen en tu tabla
    timestamps: true,
  }
);

export default Rutina;
