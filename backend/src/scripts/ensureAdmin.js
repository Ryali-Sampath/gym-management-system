// src/scripts/ensureAdmin.js
import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { sequelize, Usuario } from '../models/index.js';

async function main() {
  try {
    await sequelize.authenticate();

    const email   = process.env.ADMIN_EMAIL    || 'admin@gimnasio.app';
    const plain   = process.env.ADMIN_PASSWORD || 'admin123';
    const nombre  = process.env.ADMIN_NAME     || 'Administrador';
    const telefono = process.env.ADMIN_PHONE   || null;

    let user = await Usuario.findOne({ where: { email } });
    const hash = await bcrypt.hash(plain, Number(process.env.HASH_ROUNDS || 10));

    if (!user) {
      user = await Usuario.create({
        nombre,
        email,
        telefono,
        password: hash,         // usamos columna 'password'
        rol: 'ADMIN',
        activo: true
      });
      console.log(`✅ ADMIN creado: ${email} / ${plain}`);
    } else {
      await user.update({
        password: hash,
        rol: 'ADMIN',
        activo: true,
        nombre: user.nombre || nombre
      });
      console.log(`✅ ADMIN actualizado: ${email} / ${plain}`);
    }

    console.log('Listo');
    process.exit(0);
  } catch (err) {
    console.error('❌ ensureAdmin error:', err);
    process.exit(1);
  }
}

main();
