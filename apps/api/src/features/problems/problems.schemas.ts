import { z } from 'zod';

export const ProblemCodeParamSchema = z.object({
    code: z
        .string()
        .min(1)
        .max(20)
        .regex(/^P\d{4,}$/, 'Invalid problem code'),
});

export const ProblemListQuerySchema = z.object({
    /** Comma-separated tag filter, e.g. "basics,arithmetic". */
    tags: z.string().optional(),
    /** Min difficulty (1-10). */
    minDifficulty: z.coerce.number().int().min(1).max(10).optional(),
    /** Max difficulty (1-10). */
    maxDifficulty: z.coerce.number().int().min(1).max(10).optional(),
    /** Free-text search on title. */
    search: z.string().trim().min(1).max(120).optional(),
    /** Pagination. */
    page: z.coerce.number().int().min(1).default(1),
    pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

export type ProblemListQuery = z.infer<typeof ProblemListQuerySchema>;
