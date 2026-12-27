import env, { validateEnv } from './config/env.js';
import { connectDB, disconnectDB } from './config/db.js';
import { createApp } from './app.js';
import { startReminderScheduler, stopReminderScheduler } from './services/reminderService.js';

async function bootstrap() {
  validateEnv();
  await connectDB();

  const app = createApp();
  const server = app.listen(env.port, () => {
    console.log(
      `[server] CampusTrack API running in ${env.nodeEnv} mode on http://localhost:${env.port}`
    );
  });

  startReminderScheduler();

  const shutdown = async (signal) => {
    console.log(`[server] Received ${signal}. Shutting down gracefully...`);
    stopReminderScheduler();
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

bootstrap().catch((err) => {
  console.error('[server] Failed to start:', err.message);
  process.exit(1);
});
