// backend/src/models/RutinaDetalle.js
import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/sequelize.js';

export class RutinaDetalle extends Model {}

RutinaDetalle.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },

    rutina_id: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'rutina_id',
    },

    ejercicio_id: {
      type: DataTypes.UUID,
      allowNull: true,
      field: 'ejercicio_id',
    },

    ejercicio: {
      type: DataTypes.STRING,
      allowNull: true,
      field: 'ejercicio',
    },

    dia: {
      type: DataTypes.STRING,
      allowNull: true,
      defaultValue: 'Lunes',
      field: 'dia',
    },

    series: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'series',
    },

    // El código usa "reps"; en DB existe "reps" (ya lo agregaste)
    reps: {
      type: DataTypes.STRING,
      allowNull: true,
      field: 'reps',
    },

    // El código usa "peso"; en DB se llama "peso_objetivo"
    peso: {
      type: DataTypes.STRING,
      allowNull: true,
      field: 'peso_objetivo',
    },

    descanso: {
      type: DataTypes.STRING,
      allowNull: true,
      field: 'descanso',
    },

    notas: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'notas',
    },

    orden: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'orden',
    },

    // (Opcional) si querés poder ordenar por fecha aunque timestamps estén en false
    created_at: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'created_at',
    },
  },
  {
    sequelize,
    modelName: 'RutinaDetalle',
    tableName: 'rutina_detalles', // usamos la tabla plural
    timestamps: false,
    underscored: true,
  }
);

export default RutinaDetalle;
