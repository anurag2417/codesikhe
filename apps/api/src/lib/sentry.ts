import * as Sentry from '@sentry/node';
import { env } from '../config/env.js';
import { logger } from './logger.js';

export function initSentry(): void {
    if (!env.SENTRY_DSN) {
        if (env.NODE_ENV === 'production') {
            logger.warn('SENTRY_DSN not set in production; error reporting is disabled');
        }
        return;
    }

    Sentry.init({
        dsn: env.SENTRY_DSN,
        environment: env.NODE_ENV,
        // Only send a percentage of transactions — free tier has a quota.
        tracesSampleRate: env.NODE_ENV === 'production' ? 0.1 : 1.0,
    });

    logger.info({ env: env.NODE_ENV }, 'Sentry initialized');
}

/**
 * Report an error to Sentry if configured. Safe to call always.
 */
export function reportError(err: unknown, context?: Record<string, unknown>): void {
    if (!env.SENTRY_DSN) return;
    Sentry.captureException(err, context ? { extra: context } : undefined);
}

export { Sentry };
