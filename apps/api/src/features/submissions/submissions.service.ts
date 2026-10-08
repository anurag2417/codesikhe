import { prisma } from '../../lib/prisma.js';
import { PUBLISHED_PROBLEM } from '../../lib/visibility.js';
import { BadRequestError, NotFoundError } from '../../lib/errors.js';
import { awardXpOnce, recordDailyActivity, XP } from '../../lib/gamification.js';
import type { SubmissionSummary, SubmissionDetail, PerTestResult } from '@codesikhe/shared';
import type { CreateSubmissionBody } from '@codesikhe/shared';

interface CreateResult {
    submission: SubmissionDetail;
    xpAwarded: number;
    firstAc: boolean;
}

/**
 * Create a submission.
 *
 * Trust model (PLAN.md §3 rule 3): the client already ran the code against
 * judge tests and computed per-test verdicts. We do NOT re-execute the code.
 * But we DO:
 *   - Reject unknown languages
 *   - Cap code size at 64 KB
 *   - Recompute AC from passedCount === totalCount
 *   - Check totalCount against the real test count from the DB
 *   - Award XP on the user's first AC for this problem
 */
export async function createSubmission(
    userId: string,
    body: CreateSubmissionBody,
): Promise<CreateResult> {
    const problem = await prisma.problem.findFirst({
        where: { code: body.problemCode, ...PUBLISHED_PROBLEM },
        select: {
            id: true,
            code: true,
            title: true,
            timeLimitMs: true,
            _count: { select: { testCases: true } },
        },
    });
    if (!problem) throw new NotFoundError('Problem not found');

    // Sanity check on the client's report.
    if (body.totalCount !== problem._count.testCases) {
        throw new BadRequestError(
            `Reported totalCount ${body.totalCount} does not match the actual ` +
                `test count ${problem._count.testCases}`,
        );
    }
    if (body.passedCount > body.totalCount) {
        throw new BadRequestError('passedCount cannot exceed totalCount');
    }

    // Recompute the verdict from counts. Ignore whatever the client claimed.
    const verdict: 'AC' | 'WA' = body.passedCount === body.totalCount ? 'AC' : 'WA';

    // Persist.
    const created = await prisma.submission.create({
        data: {
            userId,
            problemId: problem.id,
            itemId: body.itemId ?? null,
            source: body.source,
            language: body.language,
            code: body.code,
            verdict,
            passedCount: body.passedCount,
            totalCount: body.totalCount,
            timeMs: body.timeMs ?? null,
            perTest: body.perTest as unknown as object,
        },
    });

    // Streak tick (idempotent for today).
    await recordDailyActivity(userId);

    // Award XP on the user's first AC for this problem.
    let xpAwarded = 0;
    let firstAc = false;
    if (verdict === 'AC') {
        const priorAc = await prisma.submission.count({
            where: { userId, problemId: problem.id, verdict: 'AC' },
        });
        firstAc = priorAc === 1; // this one is the first

        if (firstAc) {
            xpAwarded = await awardXpOnce({
                userId,
                amount: XP.FIRST_AC_BASE,
                reason: 'FIRST_AC',
                refType: 'problem',
                refId: problem.id,
            });
        }
    }

    return {
        submission: toDetail(created, problem.code, problem.title),
        xpAwarded,
        firstAc,
    };
}

export async function listMySubmissions(
    userId: string,
    opts: { problemCode?: string; page: number; pageSize: number },
): Promise<{ submissions: SubmissionSummary[]; total: number; page: number; pageSize: number }> {
    const page = Math.max(1, Math.floor(Number(opts.page)) || 1);
    const pageSize = Math.min(50, Math.max(1, Math.floor(Number(opts.pageSize)) || 20));

    const where = {
        userId,
        ...(opts.problemCode ? { problem: { code: opts.problemCode } } : {}),
    };

    const [rows, total] = await Promise.all([
        prisma.submission.findMany({
            where,
            orderBy: { createdAt: 'desc' },
            skip: (page - 1) * pageSize,
            take: pageSize,
            include: {
                problem: { select: { code: true, title: true } },
            },
        }),
        prisma.submission.count({ where }),
    ]);

    const submissions: SubmissionSummary[] = rows.map((s) => ({
        id: s.id,
        problemId: s.problemId,
        problemCode: s.problem.code,
        problemTitle: s.problem.title,
        language: s.language,
        verdict: s.verdict,
        passedCount: s.passedCount,
        totalCount: s.totalCount,
        timeMs: s.timeMs,
        createdAt: s.createdAt.toISOString(),
    }));

    return { submissions, total, page, pageSize };
}

export async function getSubmissionDetail(userId: string, id: string): Promise<SubmissionDetail> {
    const sub = await prisma.submission.findFirst({
        where: { id, userId },
        include: { problem: { select: { code: true, title: true } } },
    });
    if (!sub) throw new NotFoundError('Submission not found');
    return toDetail(sub, sub.problem.code, sub.problem.title);
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

interface SubmissionRow {
    id: string;
    problemId: string;
    itemId: string | null;
    source: 'PRACTICE' | 'COURSE' | 'SKILL_TEST';
    language: 'PYTHON' | 'RUBY';
    code: string;
    verdict: 'AC' | 'WA' | 'TLE' | 'RE' | 'CE';
    passedCount: number;
    totalCount: number;
    timeMs: number | null;
    perTest: unknown;
    createdAt: Date;
}

function toDetail(s: SubmissionRow, problemCode: string, problemTitle: string): SubmissionDetail {
    const perTest: PerTestResult[] = Array.isArray(s.perTest) ? (s.perTest as PerTestResult[]) : [];

    return {
        id: s.id,
        problemId: s.problemId,
        problemCode,
        problemTitle,
        language: s.language,
        verdict: s.verdict,
        passedCount: s.passedCount,
        totalCount: s.totalCount,
        timeMs: s.timeMs,
        createdAt: s.createdAt.toISOString(),
        code: s.code,
        perTest,
        itemId: s.itemId,
        source: s.source,
    };
}
