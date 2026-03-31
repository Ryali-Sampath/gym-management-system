// backend/src/utils/includeUserPublic.js
import { Usuario } from '../models/index.js';

export const includeUserPublic = {
  model: Usuario,
  as: 'Usuario', // ← alias definido en las asociaciones
  attributes: ['id', 'nombre', 'email', 'telefono', 'rol', 'activo', 'created_at', 'updated_at'],
};
