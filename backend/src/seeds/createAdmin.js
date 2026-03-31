import 'dotenv/config';
import bcrypt from 'bcryptjs';

// imports dinámicos para asegurar orden después de dotenv
const { initDB } = await import('../config/database.js');
const { sequelize, Usuario, Alumno } = await import('../models/index.js');

const run = async () => {
  await initDB();
  await sequelize.sync();

  const nombre = 'Admin';
  const email = 'admin@gimnasio.app';  
  const telefono = '5490000000';
  const password = 'admin123';;

  const exists = await Usuario.findOne({ where: { email } });
  if (exists) {
    console.log('Ya existe admin con email', email);
    process.exit(0);
  }

  const hash = await bcrypt.hash(password, Number(process.env.HASH_ROUNDS || 10));
  const user = await Usuario.create({ nombre, email, telefono, password: hash, rol: 'ADMIN' });
  await Alumno.create({ usuario_id: user.id });

  console.log('✅ Admin creado:', email, 'id:', user.id);
  process.exit(0);
};

run().catch(e => { console.error(e); process.exit(1); });
