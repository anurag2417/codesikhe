import cors from 'cors';
import express, { type Express } from 'express';
import helmet from 'helmet';
import { pinoHttp } from 'pino-http';
import * as Sentry from '@sentry/node';
import { env } from './config/env.js';
import { logger } from './lib/logger.js';
import { initSentry } from './lib/sentry.js';
import { errorHandler } from './middleware/errorHandler.js';
import { notFound } from './middleware/notFound.js';
import { requestId } from './middleware/requestId.js';
import { router } from './routes.js';

initSentry();

export function createApp(): Express {
    const app = express();

    // Render (and most PaaS) put a reverse proxy in front of the API. Without this,
    // req.ip is the proxy IP for every request and rate limiting buckets everyone
    // together.
    app.set('trust proxy', 1);

    app.disable('x-powered-by');

    app.use(requestId);

    app.use(
        pinoHttp({
            logger,
            genReqId: (req) => req.id,
            customLogLevel: (_req, res, err) => {
                if (err || res.statusCode >= 500) return 'error';
                if (res.statusCode >= 400) return 'warn';
                return 'info';
            },
        }),
    );

    app.use(helmet());
    app.use(
        cors({
            origin: env.CORS_ORIGIN,
            credentials: true,
        }),
    );
    app.use(express.json({ limit: '2mb' }));
    app.use(express.urlencoded({ extended: true, limit: '2mb' }));

    // Sentry request handler must come before routes.
    if (env.SENTRY_DSN) {
        Sentry.setupExpressErrorHandler(app);
    }

    app.use(router);

    app.use(notFound);
    app.use(errorHandler);

    return app;
}
