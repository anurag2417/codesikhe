import { createApp } from '../../src/app.js';

/**
 * Builds a fresh Express app instance for each test file. Cheap.
 */
export function buildTestApp() {
    return createApp();
}
