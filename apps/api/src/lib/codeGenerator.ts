import { prisma } from './prisma.js';

const CODE_CONFIG = {
    ROADMAP: { prefix: 'R', start: 1000, pad: 4 },
    COURSE: { prefix: 'C', start: 1000, pad: 4 },
    PROBLEM: { prefix: 'P', start: 10000, pad: 5 },
    MCQ: { prefix: 'Q', start: 10000, pad: 5 },
    SKILL_TEST: { prefix: 'T', start: 1000, pad: 4 },
} as const;

export type CodeKind = keyof typeof CODE_CONFIG;

/**
 * Atomically increments the counter for `kind` and returns the next code.
 * Safe under concurrency — the upsert is a single atomic operation.
 *
 * The counter value always represents "the last code handed out".
 * On first creation we start at `start`, then increment, so the first code
 * returned is `start + 1`. E.g. PROBLEM → first code is P10001.
 */
export async function nextCode(kind: CodeKind): Promise<string> {
    const config = CODE_CONFIG[kind];

    const counter = await prisma.counter.upsert({
        where: { key: kind },
        create: { key: kind, value: config.start + 1 },
        update: { value: { increment: 1 } },
    });

    const padded = String(counter.value).padStart(config.pad, '0');
    return `${config.prefix}${padded}`;
}
