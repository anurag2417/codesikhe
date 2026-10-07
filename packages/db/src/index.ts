import { PrismaClient } from '@prisma/client';

// Singleton pattern for dev hot reload. Without this, `tsx watch` and Next-style
// hot reloading spawn a new PrismaClient on every reload and exhaust the
// database connection pool.
declare global {
    // eslint-disable-next-line no-var
    var __codesikhe_prisma__: PrismaClient | undefined;
}

function createPrismaClient(): PrismaClient {
    return new PrismaClient({
        log:
            process.env.NODE_ENV === 'development'
                ? [
                      { level: 'query', emit: 'event' },
                      { level: 'warn', emit: 'stdout' },
                      { level: 'error', emit: 'stdout' },
                  ]
                : [
                      { level: 'warn', emit: 'stdout' },
                      { level: 'error', emit: 'stdout' },
                  ],
    });
}

export const prisma: PrismaClient = globalThis.__codesikhe_prisma__ ?? createPrismaClient();

if (process.env.NODE_ENV !== 'production') {
    globalThis.__codesikhe_prisma__ = prisma;
}

// Re-export Prisma's generated types so consumers don't have to reach into
// @prisma/client directly.
export * from '@prisma/client';
