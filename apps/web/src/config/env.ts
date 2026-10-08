/**
 * Typed env loader for the web app.
 *
 * Vite exposes all VITE_* variables on import.meta.env. This module reads
 * them once and validates shape, so the rest of the app gets typed access
 * and clear errors on misconfiguration.
 *
 * The VITE_ prefix means: this value ships to the browser. Never put secrets
 * here.
 */

interface WebEnv {
    API_URL: string;
    FIREBASE_API_KEY: string;
    FIREBASE_AUTH_DOMAIN: string;
    FIREBASE_PROJECT_ID: string;
    FIREBASE_APP_ID: string;
    SENTRY_DSN: string | undefined;
    MODE: 'development' | 'production' | 'test';
    DEV: boolean;
    PROD: boolean;
}

function required(key: keyof ImportMetaEnv, value: string | undefined): string {
    if (!value || value.length === 0) {
        throw new Error(`Missing required env variable: ${key}. Check your root .env file.`);
    }
    return value;
}

const mode = import.meta.env.MODE as WebEnv['MODE'];

export const env: WebEnv = {
    API_URL: required('VITE_API_URL', import.meta.env.VITE_API_URL),
    FIREBASE_API_KEY: required('VITE_FIREBASE_API_KEY', import.meta.env.VITE_FIREBASE_API_KEY),
    FIREBASE_AUTH_DOMAIN: required(
        'VITE_FIREBASE_AUTH_DOMAIN',
        import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    ),
    FIREBASE_PROJECT_ID: required(
        'VITE_FIREBASE_PROJECT_ID',
        import.meta.env.VITE_FIREBASE_PROJECT_ID,
    ),
    FIREBASE_APP_ID: required('VITE_FIREBASE_APP_ID', import.meta.env.VITE_FIREBASE_APP_ID),
    SENTRY_DSN: import.meta.env.VITE_SENTRY_DSN || undefined,
    MODE: mode,
    DEV: import.meta.env.DEV,
    PROD: import.meta.env.PROD,
};
