import { prisma } from '../../lib/prisma.js';
import { PUBLISHED_MCQ } from '../../lib/visibility.js';
import { NotFoundError } from '../../lib/errors.js';
import { awardXpOnce, recordDailyActivity, XP } from '../../lib/gamification.js';
import type { McqPublic, AnswerMcqResponse } from '@codesikhe/shared';

export async function getMcqByCode(code: string, userId?: string): Promise<McqPublic> {
    const mcq = await prisma.mcq.findFirst({
        where: { code, ...PUBLISHED_MCQ },
        select: {
            id: true,
            code: true,
            questionMd: true,
            type: true,
            options: true,
            hints: true,
            status: true,
        },
    });
    if (!mcq) throw new NotFoundError('MCQ not found');

    let solved: boolean | undefined;
    let attempted: boolean | undefined;
    if (userId) {
        const attempts = await prisma.mcqAttempt.findMany({
            where: { userId, mcqId: mcq.id },
            select: { isCorrect: true },
        });
        attempted = attempts.length > 0;
        solved = attempts.some((a) => a.isCorrect);
    }

    return {
        id: mcq.id,
        code: mcq.code,
        questionMd: mcq.questionMd,
        type: mcq.type,
        options: mcq.options as McqPublic['options'],
        hints: Array.isArray(mcq.hints) ? (mcq.hints as string[]) : [],
        status: mcq.status,
        solved,
        attempted,
    };
}

/**
 * Answer an MCQ. Correctness is checked on the server (PLAN.md §3 rule 4):
 * the correct option is never sent to the client before answering.
 */
export async function answerMcq(
    userId: string,
    code: string,
    selected: string[],
): Promise<AnswerMcqResponse> {
    const mcq = await prisma.mcq.findFirst({
        where: { code, ...PUBLISHED_MCQ },
        select: {
            id: true,
            correctOptionIds: true,
            explanationMd: true,
            type: true,
        },
    });
    if (!mcq) throw new NotFoundError('MCQ not found');

    // Determine correctness.
    // - SINGLE: selected has exactly 1 element, matching correctOptionIds[0].
    // - MULTI: sets are equal (order-insensitive).
    const selectedSet = new Set(selected);
    const correctSet = new Set(mcq.correctOptionIds);
    const isCorrect =
        selectedSet.size === correctSet.size && [...selectedSet].every((id) => correctSet.has(id));

    // Persist the attempt (even if wrong — we want the history).
    await prisma.mcqAttempt.create({
        data: {
            userId,
            mcqId: mcq.id,
            selected,
            isCorrect,
        },
    });

    // Streak tick.
    await recordDailyActivity(userId);

    // Award XP once per MCQ (first correct only).
    let xpAwarded = 0;
    let firstCorrect = false;
    if (isCorrect) {
        const priorCorrect = await prisma.mcqAttempt.count({
            where: { userId, mcqId: mcq.id, isCorrect: true },
        });
        firstCorrect = priorCorrect === 1;

        if (firstCorrect) {
            xpAwarded = await awardXpOnce({
                userId,
                amount: XP.MCQ_FIRST_CORRECT,
                reason: 'MCQ_FIRST_CORRECT',
                refType: 'mcq',
                refId: mcq.id,
            });
        }
    }

    return {
        isCorrect,
        correctOptionIds: mcq.correctOptionIds,
        explanationMd: mcq.explanationMd,
        xpAwarded,
        firstCorrect,
    };
}
