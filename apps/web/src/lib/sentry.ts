import * as Sentry from '@sentry/react';
import { env } from '@/config/env';

/**
 * Sentry is optional on the web too. If VITE_SENTRY_DSN is unset, this is a
 * no-op. Errors still surface in the console.
 */
export function initSentry(): void {
    if (!env.SENTRY_DSN) {
        if (env.PROD) {
            console.warn('[sentry] VITE_SENTRY_DSN not set in production');
        }
        return;
    }

    Sentry.init({
        dsn: env.SENTRY_DSN,
        environment: env.MODE,
        tracesSampleRate: env.PROD ? 0.1 : 1.0,
    });
}

export function reportError(err: unknown, context?: Record<string, unknown>): void {
    if (!env.SENTRY_DSN) return;
    Sentry.captureException(err, context ? { extra: context } : undefined);
}

export { Sentry };
