import { z } from 'zod';
import { LanguageSchema, VerdictSchema } from './problem.js';

export const SubmissionSourceSchema = z.enum(['PRACTICE', 'COURSE', 'SKILL_TEST']);

export const PerTestResultSchema = z.object({
    index: z.number().int().nonnegative(),
    verdict: VerdictSchema,
    passed: z.boolean(),
    timeMs: z.number().int().nonnegative(),
    note: z.string().optional(),
});

export type PerTestResult = z.infer<typeof PerTestResultSchema>;

/**
 * Body for POST /submissions.
 *
 * The client has already run the code against the judge tests locally and
 * computed the verdict. We trust the client's per-test results (rule 3), but
 * recompute the overall verdict from passedCount/totalCount.
 */
export const CreateSubmissionBodySchema = z.object({
    problemCode: z.string().regex(/^P\d{4,}$/, 'Invalid problem code'),
    itemId: z.string().uuid().optional(),
    source: SubmissionSourceSchema.default('PRACTICE'),
    language: LanguageSchema,
    code: z
        .string()
        .min(1, 'Code is required')
        .max(64 * 1024, 'Code exceeds 64 KB limit'),
    passedCount: z.number().int().nonnegative(),
    totalCount: z.number().int().positive(),
    timeMs: z.number().int().nonnegative().optional(),
    perTest: z.array(PerTestResultSchema).default([]),
});

export type CreateSubmissionBody = z.infer<typeof CreateSubmissionBodySchema>;

export const SubmissionSummarySchema = z.object({
    id: z.string().uuid(),
    problemId: z.string().uuid(),
    problemCode: z.string(),
    problemTitle: z.string(),
    language: LanguageSchema,
    verdict: VerdictSchema,
    passedCount: z.number().int().nonnegative(),
    totalCount: z.number().int().positive(),
    timeMs: z.number().int().nonnegative().nullable(),
    createdAt: z.string(),
});

export type SubmissionSummary = z.infer<typeof SubmissionSummarySchema>;

export const SubmissionDetailSchema = SubmissionSummarySchema.extend({
    code: z.string(),
    perTest: z.array(PerTestResultSchema),
    itemId: z.string().uuid().nullable(),
    source: SubmissionSourceSchema,
});

export type SubmissionDetail = z.infer<typeof SubmissionDetailSchema>;
