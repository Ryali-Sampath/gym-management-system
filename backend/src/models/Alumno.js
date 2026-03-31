import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/sequelize.js';

export class Alumno extends Model {}

Alumno.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    usuario_id: {
      type: DataTypes.CHAR(36),
      allowNull: false,
    },
    fecha_nac: {
      type: DataTypes.DATEONLY,
      allowNull: true,
      field: 'fecha_nac',
    },
    sexo: { type: DataTypes.STRING(10), allowNull: true },
    altura_cm: { type: DataTypes.INTEGER, allowNull: true },
    peso_kg: { type: DataTypes.DECIMAL(10, 2), allowNull: true },
    notas: { type: DataTypes.TEXT, allowNull: true },
  },
  {
    sequelize,
    modelName: 'Alumno',
    tableName: 'alumnos',
    timestamps: true,
    underscored: true,
  }
);
