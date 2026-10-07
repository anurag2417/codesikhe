import { createApp } from './app.js';
import { env } from './config/env.js';
import { logger } from './lib/logger.js';

const app = createApp();

const server = app.listen(env.PORT, () => {
    logger.info(
        { port: env.PORT, env: env.NODE_ENV, cors: env.CORS_ORIGIN },
        'CodeSikhe API listening',
    );
});

function shutdown(signal: string): void {
    logger.info({ signal }, 'Shutting down');
    server.close((err) => {
        if (err) {
            logger.error({ err }, 'Error during shutdown');
            process.exit(1);
        }
        process.exit(0);
    });
    // Hard exit if graceful close hangs
    setTimeout(() => process.exit(1), 10_000).unref();
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
