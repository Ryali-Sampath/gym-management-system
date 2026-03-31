// src/migrations/run.js
import 'dotenv/config';
import { up, down, status } from './migrator.js';

const cmd = process.argv[2] || 'up';

(async () => {
  if (cmd === 'up')      await up();
  else if (cmd === 'down') await down();
  else if (cmd === 'status') {
    const pending = await status();
    console.log('Pending migrations:', pending.map(m => m.name));
  } else {
    console.log('Usage: node src/migrations/run.js [up|down|status]');
  }
  process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
