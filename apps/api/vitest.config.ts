import { defineConfig } from 'vitest/config';

export default defineConfig({
    test: {
        globals: false,
        environment: 'node',
        include: ['tests/**/*.test.ts'],
        setupFiles: ['./tests/setup.ts'],
        clearMocks: true,
        restoreMocks: true,
        pool: 'forks',
        // Vitest 5: singleFork is now top-level, not nested under poolOptions.
        singleFork: true,
        testTimeout: 30_000,
        hookTimeout: 30_000,
    },
});
