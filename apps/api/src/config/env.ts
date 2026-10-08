import { config as loadDotenv } from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';

// Load the root .env once, before anything else reads process.env.
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootEnvPath = path.resolve(__dirname, '../../../../.env');
loadDotenv({ path: rootEnvPath, quiet: true });

const EnvSchema = z
    .object({
        NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),

        PORT: z.coerce.number().int().positive().default(4000),
        CORS_ORIGIN: z.string().url().default('http://localhost:5173'),

        DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
        DIRECT_URL: z.string().min(1, 'DIRECT_URL is required'),

        TEST_DATABASE_URL: z.string().optional(),
        TEST_DIRECT_URL: z.string().optional(),

        FIREBASE_PROJECT_ID: z.string().min(1, 'FIREBASE_PROJECT_ID is required'),
        FIREBASE_CLIENT_EMAIL: z.string().email('FIREBASE_CLIENT_EMAIL must be an email'),
        FIREBASE_PRIVATE_KEY: z.string().min(1, 'FIREBASE_PRIVATE_KEY is required'),

        OWNER_EMAIL: z.string().email('OWNER_EMAIL must be an email'),

        STREAK_TIMEZONE: z.string().default('Asia/Kolkata'),

        AI_ENABLED: z
            .enum(['true', 'false'])
            .default('false')
            .transform((v) => v === 'true'),
        GROQ_API_KEY: z.string().optional(),
        GROQ_MODEL: z.string().optional(),
        AI_DAILY_LIMIT_PER_USER: z.coerce.number().int().positive().default(20),

        SENTRY_DSN: z.string().optional(),
    })
    .superRefine((env, ctx) => {
        // PLAN.md §3 rule 12: the API refuses to start if an enabled flag is missing its keys.
        if (env.AI_ENABLED) {
            if (!env.GROQ_API_KEY) {
                ctx.addIssue({
                    code: 'custom',
                    path: ['GROQ_API_KEY'],
                    message: 'GROQ_API_KEY is required when AI_ENABLED=true',
                });
            }
            if (!env.GROQ_MODEL) {
                ctx.addIssue({
                    code: 'custom',
                    path: ['GROQ_MODEL'],
                    message: 'GROQ_MODEL is required when AI_ENABLED=true',
                });
            }
        }
        if (env.NODE_ENV === 'production' && !env.SENTRY_DSN) {
            // Warning only. Sentry stays optional.
            console.warn('[env] SENTRY_DSN is not set in production; error reporting is disabled.');
        }
    });

const parsed = EnvSchema.safeParse(process.env);

if (!parsed.success) {
    // Print a clean, readable error then exit. Never leak values.
    const issues = parsed.error.issues
        .map((i) => `  - ${i.path.join('.') || '(root)'}: ${i.message}`)
        .join('\n');
    console.error(`[env] Invalid environment configuration:\n${issues}`);
    process.exit(1);
}

export const env = parsed.data;
export type Env = typeof env;
