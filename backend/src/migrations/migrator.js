// src/migrations/migrator.js
import { Umzug, SequelizeStorage } from 'umzug';
import { sequelize } from '../models/index.js';

export const migrator = new Umzug({
  migrations: {
    glob: 'src/migrations/*.mjs',   // usaremos archivos .mjs para ESM
  },
  context: sequelize.getQueryInterface(),
  storage: new SequelizeStorage({ sequelize }), // tabla SequelizeMeta
  logger: console,
});

export async function up()   { await migrator.up(); }
export async function down() { await migrator.down(); }
export async function status(){ return migrator.pending(); }
