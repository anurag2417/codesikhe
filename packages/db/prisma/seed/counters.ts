import { prisma } from '../../src/index.js';

const COUNTER_KEYS = ['ROADMAP', 'COURSE', 'PROBLEM', 'MCQ', 'SKILL_TEST'] as const;
export type CounterKey = (typeof COUNTER_KEYS)[number];

/**
 * Ensures each counter row exists with at least the given value.
 * Never lowers an existing counter — only raises it.
 */
export async function ensureCounters(minimums: Partial<Record<CounterKey, number>>): Promise<void> {
    for (const key of COUNTER_KEYS) {
        const min = minimums[key] ?? 0;
        const existing = await prisma.counter.findUnique({ where: { key } });
        if (!existing) {
            await prisma.counter.create({ data: { key, value: min } });
        } else if (existing.value < min) {
            await prisma.counter.update({ where: { key }, data: { value: min } });
        }
    }
}
