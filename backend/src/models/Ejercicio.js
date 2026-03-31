// backend/src/models/Ejercicio.js
import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/sequelize.js';

export class Ejercicio extends Model {}

Ejercicio.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    nombre: { type: DataTypes.STRING(190), allowNull: false, unique: true },
    grupo_muscular: { type: DataTypes.STRING(120), allowNull: true },
    descripcion: { type: DataTypes.TEXT, allowNull: true },
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  },
  {
    sequelize,
    modelName: 'Ejercicio',
    tableName: 'ejercicios',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: false,        // << NO EXISTE EN TU TABLA
    underscored: true,
  }
);

export default Ejercicio;
