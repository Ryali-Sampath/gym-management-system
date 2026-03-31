import { sequelize } from './sequelize.js';

export const initDB = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ DB conectada');
  } catch (e) {
    console.error('❌ Error DB:', e.message);
    throw e;
  }
};
