import { prisma } from './prisma.js';
import { env } from '../config/env.js';
import { logger } from './logger.js';

/**
 * XP award amounts. Centralized here so changing them is one edit.
 */
export const XP = {
    FIRST_AC_BASE: 10,
    READING_COMPLETE: 5,
    MCQ_FIRST_CORRECT: 5,
    SKILL_TEST_PASS: 100,
} as const;

/**
 * Award XP exactly once per (reason, refType, refId) tuple. If the user has
 * already received XP for this reason and reference, this is a no-op.
 *
 * Returns the amount awarded (0 if none).
 */
export async function awardXpOnce(opts: {
    userId: string;
    amount: number;
    reason: string;
    refType?: string;
    refId?: string;
}): Promise<number> {
    const { userId, amount, reason, refType, refId } = opts;
    if (amount <= 0) return 0;

    // Idempotency check: does this (user, reason, ref) tuple already exist?
    const existing = await prisma.xpLog.findFirst({
        where: {
            userId,
            reason,
            refType: refType ?? null,
            refId: refId ?? null,
        },
        select: { id: true },
    });
    if (existing) return 0;

    await prisma.$transaction([
        prisma.xpLog.create({
            data: { userId, amount, reason, refType: refType ?? null, refId: refId ?? null },
        }),
        prisma.user.update({
            where: { id: userId },
            data: { xpTotal: { increment: amount } },
        }),
    ]);

    return amount;
}

/**
 * Compute today's date in the configured streak timezone, as YYYY-MM-DD.
 * Returns a Date object representing that day at midnight UTC.
 */
function todayInTimezone(timezone: string): Date {
    const now = new Date();
    const fmt = new Intl.DateTimeFormat('en-CA', {
        timeZone: timezone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
    });
    const parts = fmt.formatToParts(now);
    const y = parts.find((p) => p.type === 'year')!.value;
    const m = parts.find((p) => p.type === 'month')!.value;
    const d = parts.find((p) => p.type === 'day')!.value;
    return new Date(`${y}-${m}-${d}T00:00:00Z`);
}

function dayDifference(a: Date, b: Date): number {
    const oneDay = 24 * 60 * 60 * 1000;
    return Math.round((b.getTime() - a.getTime()) / oneDay);
}

/**
 * Record activity for today and update the streak.
 *
 * Rules:
 *   - If today == lastActiveDate, no change.
 *   - If today == lastActiveDate + 1 day, increment streak.
 *   - Otherwise, reset streak to 1.
 *
 * Also bumps `longestStreak` when appropriate.
 */
export async function recordDailyActivity(userId: string): Promise<void> {
    const today = todayInTimezone(env.STREAK_TIMEZONE);

    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: {
            lastActiveDate: true,
            currentStreak: true,
            longestStreak: true,
        },
    });
    if (!user) return;

    const last = user.lastActiveDate;
    let newStreak = user.currentStreak;
    let shouldWrite = false;

    if (!last) {
        newStreak = 1;
        shouldWrite = true;
    } else {
        const diff = dayDifference(last, today);
        if (diff === 0) {
            // Same day — nothing to do.
            return;
        } else if (diff === 1) {
            newStreak = user.currentStreak + 1;
            shouldWrite = true;
        } else {
            newStreak = 1;
            shouldWrite = true;
        }
    }

    if (!shouldWrite) return;

    const longest = Math.max(user.longestStreak, newStreak);

    await prisma.user.update({
        where: { id: userId },
        data: {
            lastActiveDate: today,
            currentStreak: newStreak,
            longestStreak: longest,
        },
    });

    logger.debug({ userId, newStreak, longest }, 'Streak updated');
}
