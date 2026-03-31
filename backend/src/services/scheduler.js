import cron from 'node-cron';
import { notifyPendingPayments, processScheduled } from './notificationService.js';

export const bootJobs = () => {
  cron.schedule('0 10 * * *', async () => {
    try {
      await notifyPendingPayments(3);
      await processScheduled();
      console.log('🔔 Reminders enviados');
    } catch (e) {
      console.error('❌ Error en job:', e.message);
    }
  });
};
