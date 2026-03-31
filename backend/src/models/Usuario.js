import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/sequelize.js';

export class Usuario extends Model {}

Usuario.init(
  {
    id: {
      type: DataTypes.CHAR(36),
      allowNull: false,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },

    nombre: { type: DataTypes.STRING(190), allowNull: false },

    email: {
      type: DataTypes.STRING(190),
      allowNull: false,
      unique: true,
      validate: { isEmail: true },
    },

    telefono: { type: DataTypes.STRING(50), allowNull: true },

    // Hash de contraseña (campo usado por login)
    password: { type: DataTypes.STRING(255), allowNull: true, field: 'password' },
    // Campo legacy opcional
    pass_hash: { type: DataTypes.STRING(255), allowNull: true, field: 'pass_hash' },

    rol: {
      type: DataTypes.ENUM('ADMIN', 'COACH', 'ALUMNO'),
      allowNull: false,
      defaultValue: 'ALUMNO',
    },

    activo: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },

    createdAt: { type: DataTypes.DATE, field: 'created_at' },
    updatedAt: { type: DataTypes.DATE, field: 'updated_at' },
  },
  {
    sequelize,
    modelName: 'Usuario',
    tableName: 'usuarios',
    underscored: true,
    timestamps: true,
  }
);
