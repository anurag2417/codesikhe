/**
 * Test setup: runs before any test file.
 *
 * Swaps DATABASE_URL and DIRECT_URL to the test branch BEFORE the API imports
 * the Prisma client. Without this, tests would hit the dev database.
 */
import { config as loadDotenv } from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
loadDotenv({ path: path.resolve(__dirname, '../../../.env') });

if (!process.env.TEST_DATABASE_URL || !process.env.TEST_DIRECT_URL) {
    throw new Error('TEST_DATABASE_URL and TEST_DIRECT_URL must be set in .env to run API tests');
}

process.env.DATABASE_URL = process.env.TEST_DATABASE_URL;
process.env.DIRECT_URL = process.env.TEST_DIRECT_URL;
process.env.NODE_ENV = 'test';
