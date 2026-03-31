import { start } from './app.js';
import { bootJobs } from './services/scheduler.js';

const PORT = process.env.PORT || 4000;

start().then(app => {
  const server = app.listen(PORT, () => console.log(`✅ Backend en http://localhost:${PORT}`));
  if (String(process.env.SCHEDULER_ENABLED || 'false') === 'true') {
    bootJobs();
    console.log('⏰ Scheduler activado');
  }
  return server;
}).catch(e => {
  console.error('❌ No se pudo iniciar:', e);
  process.exit(1);
});
