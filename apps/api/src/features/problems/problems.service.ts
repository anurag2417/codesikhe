import { prisma } from '../../lib/prisma.js';
import { PUBLISHED_PROBLEM } from '../../lib/visibility.js';
import { ForbiddenError, NotFoundError } from '../../lib/errors.js';
import type { ProblemSummary, ProblemDetail, JudgeTest } from '@codesikhe/shared';

interface ListOptions {
    tags?: string[];
    minDifficulty?: number;
    maxDifficulty?: number;
    search?: string;
    page: number;
    pageSize: number;
    /** If set, we look up per-user solve/attempt status. */
    userId?: string;
}

export interface ListProblemsResult {
    problems: ProblemSummary[];
    total: number;
    page: number;
    pageSize: number;
}

export async function listProblems(opts: ListOptions): Promise<ListProblemsResult> {
    // Coerce defensively. Express 5's req.query handling has bitten us twice,
    // so we never trust the input types at this layer.
    const page = Math.max(1, Math.floor(Number(opts.page)) || 1);
    const pageSize = Math.min(100, Math.max(1, Math.floor(Number(opts.pageSize)) || 20));
    const minDifficulty =
        opts.minDifficulty !== undefined && Number.isFinite(Number(opts.minDifficulty))
            ? Number(opts.minDifficulty)
            : undefined;
    const maxDifficulty =
        opts.maxDifficulty !== undefined && Number.isFinite(Number(opts.maxDifficulty))
            ? Number(opts.maxDifficulty)
            : undefined;

    const where = {
        ...PUBLISHED_PROBLEM,
        ...(opts.tags && opts.tags.length > 0 ? { tags: { hasSome: opts.tags } } : {}),
        ...(minDifficulty !== undefined || maxDifficulty !== undefined
            ? {
                  difficultyRating: {
                      ...(minDifficulty !== undefined ? { gte: minDifficulty } : {}),
                      ...(maxDifficulty !== undefined ? { lte: maxDifficulty } : {}),
                  },
              }
            : {}),
        ...(opts.search ? { title: { contains: opts.search, mode: 'insensitive' as const } } : {}),
    };

    const [rows, total] = await Promise.all([
        prisma.problem.findMany({
            where,
            orderBy: [{ difficultyRating: 'asc' }, { createdAt: 'asc' }],
            skip: (page - 1) * pageSize,
            take: pageSize,
            select: {
                id: true,
                code: true,
                slug: true,
                title: true,
                difficultyRating: true,
                tags: true,
                status: true,
                supportedLanguages: true,
            },
        }),
        prisma.problem.count({ where }),
    ]);

    const solvedSet = new Set<string>();
    const attemptedSet = new Set<string>();
    if (opts.userId && rows.length > 0) {
        const problemIds = rows.map((r) => r.id);
        const subs = await prisma.submission.findMany({
            where: { userId: opts.userId, problemId: { in: problemIds } },
            select: { problemId: true, verdict: true },
        });
        for (const s of subs) {
            attemptedSet.add(s.problemId);
            if (s.verdict === 'AC') solvedSet.add(s.problemId);
        }
    }

    const problems: ProblemSummary[] = rows.map((r) => ({
        id: r.id,
        code: r.code,
        slug: r.slug,
        title: r.title,
        difficultyRating: r.difficultyRating,
        tags: r.tags,
        status: r.status,
        supportedLanguages: r.supportedLanguages,
        solved: opts.userId ? solvedSet.has(r.id) : undefined,
        attempted: opts.userId ? attemptedSet.has(r.id) : undefined,
    }));

    return { problems, total, page, pageSize };
}

/**
 * Detail view. NEVER returns test cases.
 *
 * We surface `examples` from the Problem.examples JSON field (author-written
 * samples). The TestCase table only holds judge tests, which are served
 * exclusively by getJudgeTests().
 */
export async function getProblemByCode(code: string, userId?: string): Promise<ProblemDetail> {
    const problem = await prisma.problem.findFirst({
        where: { code, ...PUBLISHED_PROBLEM },
        select: {
            id: true,
            code: true,
            slug: true,
            title: true,
            statementMd: true,
            examples: true,
            difficultyRating: true,
            tags: true,
            executionMode: true,
            timeLimitMs: true,
            supportedLanguages: true,
            starterCode: true,
            hints: true,
            solutionMd: true,
            status: true,
        },
    });

    if (!problem) throw new NotFoundError('Problem not found');

    // Per-user solve status.
    let solved: boolean | undefined;
    let attempted: boolean | undefined;
    let solutionUnlocked = false;

    if (userId) {
        const subs = await prisma.submission.findMany({
            where: { userId, problemId: problem.id },
            select: { verdict: true },
        });
        attempted = subs.length > 0;
        solved = subs.some((s) => s.verdict === 'AC');

        // Solution unlock rule: unlocked when solved OR after 3 failed attempts.
        solutionUnlocked = solved || subs.filter((s) => s.verdict !== 'AC').length >= 3;
    }

    const starterCode = (problem.starterCode ?? {}) as {
        PYTHON?: string;
        RUBY?: string;
    };

    return {
        id: problem.id,
        code: problem.code,
        slug: problem.slug,
        title: problem.title,
        statementMd: problem.statementMd,
        examples: Array.isArray(problem.examples)
            ? (problem.examples as ProblemDetail['examples'])
            : [],
        difficultyRating: problem.difficultyRating,
        tags: problem.tags,
        status: problem.status,
        supportedLanguages: problem.supportedLanguages,
        executionMode: problem.executionMode,
        timeLimitMs: problem.timeLimitMs,
        starterCode,
        hints: Array.isArray(problem.hints) ? (problem.hints as string[]) : [],
        solutionMd: solutionUnlocked ? problem.solutionMd : null,
        solutionUnlocked,
        solved,
        attempted,
    };
}

/**
 * Judge tests — the ONLY endpoint that returns expected outputs.
 *
 * Security contract (PLAN.md §3 rule 2):
 *   - Login required.
 *   - Verified email required.
 *   - Rate limited at the route level.
 *   - Never cached by the browser (no-store).
 */
export async function getJudgeTests(code: string): Promise<{
    tests: JudgeTest[];
    timeLimitMs: number;
}> {
    const problem = await prisma.problem.findFirst({
        where: { code, ...PUBLISHED_PROBLEM },
        select: {
            id: true,
            timeLimitMs: true,
            testCases: {
                orderBy: { orderIndex: 'asc' },
                select: { input: true, expectedOutput: true },
            },
        },
    });

    if (!problem) throw new NotFoundError('Problem not found');

    if (problem.testCases.length === 0) {
        throw new ForbiddenError('This problem has no judge tests configured yet');
    }

    return {
        tests: problem.testCases.map((tc) => ({
            input: tc.input,
            expectedOutput: tc.expectedOutput,
        })),
        timeLimitMs: problem.timeLimitMs,
    };
}
