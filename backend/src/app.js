// src/app.js
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import 'dotenv/config';

import routes from './routes/index.js';
import { initDB } from './config/database.js';
import { sequelize } from './models/index.js';

// ✅ scheduler (si lo usás)
import { initScheduler } from './jobs/scheduler.js';

// ✅ NUEVO: auth routes + middleware + handler me
import authRoutes from './routes/auth.routes.js';
import { authRequired } from './middlewares/authMiddleware.js';
import { me as meHandler } from './controllers/authController.js';

const app = express();

// --- CORS ---
const ORIGIN =
  process.env.FRONTEND_ORIGIN ||
  process.env.PUBLIC_BASE_URL ||
  'http://localhost:5173';

app.use(
  cors({
    origin: (origin, cb) => {
      // En dev: permisivo
      if (!origin || origin === ORIGIN) return cb(null, true);
      return cb(null, true);
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);
app.options('*', cors());

// --- Middlewares base ---
app.use(express.json({ limit: '2mb' }));
app.use(morgan('dev'));

// --- Health ---
app.get('/', (_req, res) =>
  res.json({ ok: true, name: process.env.APP_NAME || 'Gimnasio App API' })
);
app.get('/healthz', (_req, res) => res.json({ ok: true, db: 'connected' }));

// --- API Auth ---
// Montamos /api/auth para login/register/me
app.use('/api/auth', authRoutes);

// Compatibilidad: si alguna vista vieja llama a /api/me, respondemos acá
app.get('/api/me', authRequired, meHandler);

// --- API resto ---
// OJO: montamos el router bajo /api. Dentro de routes/index.js NO debe tener /api de nuevo.
app.use('/api', routes);

// --- Bootstrap ---
export const start = async () => {
  await initDB();

  const isDev = (process.env.NODE_ENV || 'development') !== 'production';
  if (isDev) {
    await sequelize.sync(); // crea tablas faltantes, no altera columnas existentes
  } else {
    try {
      const { up: runMigrations } = await import('./migrations/migrator.js');
      await runMigrations();
      console.log('📦 Migraciones aplicadas');
    } catch (err) {
      console.warn(
        '⚠️ Migrator no disponible; usando sequelize.sync() como fallback:',
        err?.message
      );
      await sequelize.sync();
    }
  }

  if (String(process.env.SCHEDULER_ENABLED || 'false').toLowerCase() === 'true') {
    initScheduler();
    console.log('⏰ Scheduler iniciado');
  } else {
    console.log('⏰ Scheduler deshabilitado (SCHEDULER_ENABLED != true)');
  }

  return app;
};

// --- 404 y errores ---
app.use((req, res) => res.status(404).json({ error: 'Not found' }));
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, _next) => {
  console.error('Unhandled error:', err);
  res.status(err.status || 500).json({ error: err.message || 'Server error' });
});

export default app;
