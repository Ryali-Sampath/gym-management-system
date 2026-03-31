// backend/src/models/RutinaAsignacion.js
import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/sequelize.js';

export class RutinaAsignacion extends Model {}

RutinaAsignacion.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    rutina_id: { type: DataTypes.UUID, allowNull: false },
    alumno_id: { type: DataTypes.UUID, allowNull: false },
    // opcional: desde / hasta si más adelante querés vigencia
  },
  {
    sequelize,
    modelName: 'RutinaAsignacion',
    tableName: 'rutina_asignaciones',
    underscored: true,
    timestamps: true,         // created_at / updated_at
    indexes: [{ unique: true, fields: ['rutina_id', 'alumno_id'] }],
  }
);

export default RutinaAsignacion;
