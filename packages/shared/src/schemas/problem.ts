import { z } from 'zod';

export const LanguageSchema = z.enum(['PYTHON', 'RUBY']);
export const VerdictSchema = z.enum(['AC', 'WA', 'TLE', 'RE', 'CE']);

// Note: ExecutionModeSchema is defined in ./catalog.ts and re-exported there.
// We import it here for use in ProblemDetailSchema but do NOT re-export it,
// to avoid a duplicate-export conflict in the barrel.

/**
 * A sample test case — safe to show publicly.
 */
export const SampleTestSchema = z.object({
    input: z.string(),
    output: z.string(),
});

export type SampleTest = z.infer<typeof SampleTestSchema>;

/**
 * Problem summary — used in list views. NEVER includes hidden test cases.
 */
export const ProblemSummarySchema = z.object({
    id: z.string().uuid(),
    code: z.string(),
    slug: z.string(),
    title: z.string(),
    difficultyRating: z.number().int().min(1).max(10),
    tags: z.array(z.string()),
    status: z.enum(['DRAFT', 'PUBLISHED']),
    supportedLanguages: z.array(LanguageSchema),
    /** Non-null if the current user has at least one AC. */
    solved: z.boolean().optional(),
    /** Non-null if the current user has submitted at least once (any verdict). */
    attempted: z.boolean().optional(),
});

export type ProblemSummary = z.infer<typeof ProblemSummarySchema>;

/**
 * Problem detail — statement, samples, starter code, hints. No hidden tests.
 */
export const ProblemDetailSchema = ProblemSummarySchema.extend({
    statementMd: z.string(),
    examples: z.array(
        z.object({
            input: z.string(),
            output: z.string(),
            explanation: z.string().optional(),
        }),
    ),
    executionMode: z.enum(['STDIN_STDOUT', 'FUNCTION']),
    timeLimitMs: z.number().int().positive(),
    starterCode: z.object({
        PYTHON: z.string().optional(),
        RUBY: z.string().optional(),
    }),
    hints: z.array(z.string()),
    solutionMd: z.string().nullable(),
    /** Server enforces: unlocks after N failed attempts or on demand. */
    solutionUnlocked: z.boolean(),
});

export type ProblemDetail = z.infer<typeof ProblemDetailSchema>;

/**
 * Judge tests — sent ONLY for submit. Contains expected outputs.
 * Rate limited + verified email required.
 */
export const JudgeTestSchema = z.object({
    input: z.string(),
    expectedOutput: z.string(),
});

export type JudgeTest = z.infer<typeof JudgeTestSchema>;

export const JudgeTestsResponseSchema = z.object({
    tests: z.array(JudgeTestSchema),
    timeLimitMs: z.number().int().positive(),
});

export type JudgeTestsResponse = z.infer<typeof JudgeTestsResponseSchema>;
