import { z } from 'zod';

export const McqTypeSchema = z.enum(['SINGLE', 'MULTI']);

export const McqOptionSchema = z.object({
    id: z.string(),
    text: z.string(),
});

export type McqOption = z.infer<typeof McqOptionSchema>;

/**
 * Public MCQ view. Never exposes `correctOptionIds` before answering.
 */
export const McqPublicSchema = z.object({
    id: z.string().uuid(),
    code: z.string(),
    questionMd: z.string(),
    type: McqTypeSchema,
    options: z.array(McqOptionSchema),
    hints: z.array(z.string()),
    status: z.enum(['DRAFT', 'PUBLISHED']),
    /** If the current user already answered correctly, this is true. */
    solved: z.boolean().optional(),
    /** If the user has attempted at all (any outcome). */
    attempted: z.boolean().optional(),
});

export type McqPublic = z.infer<typeof McqPublicSchema>;

export const AnswerMcqBodySchema = z.object({
    selected: z.array(z.string()).min(1, 'Select at least one option'),
});

export type AnswerMcqBody = z.infer<typeof AnswerMcqBodySchema>;

export const AnswerMcqResponseSchema = z.object({
    isCorrect: z.boolean(),
    correctOptionIds: z.array(z.string()),
    explanationMd: z.string().nullable(),
    /** XP awarded on this attempt, or 0 if none. */
    xpAwarded: z.number().int().nonnegative(),
    /** True if this was the user's first correct answer (unlocks explanation). */
    firstCorrect: z.boolean(),
});

export type AnswerMcqResponse = z.infer<typeof AnswerMcqResponseSchema>;
