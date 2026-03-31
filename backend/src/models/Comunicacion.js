import { DataTypes } from 'sequelize';
import { sequelize } from '../config/sequelize.js';

export const Comunicacion = sequelize.define(
  'Comunicacion',
  {
    id: { type: DataTypes.CHAR(36), defaultValue: DataTypes.UUIDV4, primaryKey: true },
    alumno_id: { type: DataTypes.CHAR(36), allowNull: true },
    alcance: { type: DataTypes.ENUM('INDIVIDUAL', 'GLOBAL', 'CUMPLE'), allowNull: false, defaultValue: 'INDIVIDUAL' },
    canal: { type: DataTypes.ENUM('WHATSAPP'), allowNull: false, defaultValue: 'WHATSAPP' },
    contenido: { type: DataTypes.TEXT, allowNull: false },
    programado_para: { type: DataTypes.DATE, allowNull: true },
    estado: {
      type: DataTypes.ENUM('PENDIENTE', 'PROGRAMADO', 'ENVIADO', 'ENTREGADO', 'ERROR'),
      allowNull: false,
      defaultValue: 'PENDIENTE',
    },
    proveedor: { type: DataTypes.STRING(30), allowNull: false, defaultValue: 'meta' },
    proveedor_msg_id: { type: DataTypes.STRING(120) },
    error: { type: DataTypes.TEXT },
    enviado_at: { type: DataTypes.DATE, allowNull: true },
  },
  {
    tableName: 'comunicaciones',
    underscored: true,
    timestamps: true, // agrega created_at / updated_at
  }
);
