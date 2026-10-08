/**
 * Reads the root .env and validates it against the API's schema.
 * Run via: pnpm check:env
 *
 * Exits 0 if valid, exits 1 with a readable error if not.
 * Never prints secret values.
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { config as loadDotenv } from 'dotenv';
import { z } from 'zod';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootEnvPath = path.resolve(__dirname, '../.env');
loadDotenv({ path: rootEnvPath });

const Schema = z.object({
    NODE_ENV: z.enum(['development', 'test', 'production']),
    PORT: z.coerce.number().int().positive(),
    CORS_ORIGIN: z.string().url(),
    DATABASE_URL: z.string().startsWith('postgresql://'),
    DIRECT_URL: z.string().startsWith('postgresql://'),
    TEST_DATABASE_URL: z.string().startsWith('postgresql://').optional(),
    TEST_DIRECT_URL: z.string().startsWith('postgresql://').optional(),
    FIREBASE_PROJECT_ID: z.string().min(1),
    FIREBASE_CLIENT_EMAIL: z.string().email(),
    FIREBASE_PRIVATE_KEY: z.string().includes('BEGIN PRIVATE KEY'),
    OWNER_EMAIL: z.string().email(),
    STREAK_TIMEZONE: z.string().min(1),
    AI_ENABLED: z.enum(['true', 'false']),
    VITE_API_URL: z.string().url(),
    VITE_FIREBASE_API_KEY: z.string().min(1),
    VITE_FIREBASE_AUTH_DOMAIN: z.string().min(1),
    VITE_FIREBASE_PROJECT_ID: z.string().min(1),
    VITE_FIREBASE_APP_ID: z.string().min(1),
});

const result = Schema.safeParse(process.env);

if (!result.success) {
    console.error('\n[check-env] .env is missing or malformed:\n');
    for (const issue of result.error.issues) {
        console.error(`  ${issue.path.join('.')}: ${issue.message}`);
    }
    console.error('\nFix the values above in C:\\dev\\codesikhe\\.env and re-run.\n');
    process.exit(1);
}

console.log('[check-env] OK — all required variables are set and well-formed.');
