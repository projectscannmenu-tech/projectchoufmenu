import { app } from './app.js';
import { connectDatabase, disconnectDatabase } from './config/database.js';
import { env } from './config/env.js';
import { logger } from './config/logger.js';

async function startServer() {
  await connectDatabase();

  const server = app.listen(env.PORT, () => {
    logger.info({ port: env.PORT }, 'MenuDigital API listening');
  });

  let isShuttingDown = false;
  const shutdown = async (signal) => {
    if (isShuttingDown) return;
    isShuttingDown = true;
    logger.info({ signal }, 'Shutting down API');
    server.close(async (error) => {
      if (error) {
        logger.error({ errorName: error.name, errorCode: error.code }, 'HTTP server failed to close cleanly');
        process.exitCode = 1;
      }
      try {
        await disconnectDatabase();
      } catch (disconnectError) {
        logger.error({
          errorName: disconnectError.name,
          errorCode: disconnectError.code,
        }, 'MongoDB disconnect failed');
        process.exitCode = 1;
      }
    });
  };

  process.once('SIGINT', () => void shutdown('SIGINT'));
  process.once('SIGTERM', () => void shutdown('SIGTERM'));
}

startServer().catch((error) => {
  logger.fatal({ errorName: error.name, errorCode: error.code }, 'API startup failed');
  process.exitCode = 1;
});

