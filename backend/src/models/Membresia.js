// backend/src/models/Membresia.js
import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/sequelize.js';

class Membresia extends Model {}

Membresia.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    alumno_id: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    plan_id: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    // columnas reales en tu tabla
    fecha_inicio: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      field: 'fecha_inicio',
    },
    fecha_fin: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      field: 'fecha_fin',
    },
    estado: {
      type: DataTypes.ENUM('ACTIVA', 'VENCIDA', 'PAUSADA'),
      defaultValue: 'ACTIVA',
    },
  },
  {
    sequelize,
    modelName: 'Membresia',
    tableName: 'membresias',
    underscored: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  }
);

// ✅ Exportamos en ambos formatos
export { Membresia };
export default Membresia;
