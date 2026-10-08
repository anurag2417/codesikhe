import { z } from 'zod';

export const SubmissionIdParamSchema = z.object({
    id: z.string().uuid('Invalid submission id'),
});

export const ListSubmissionsQuerySchema = z.object({
    problemCode: z
        .string()
        .regex(/^P\d{4,}$/, 'Invalid problem code')
        .optional(),
    page: z.coerce.number().int().min(1).default(1),
    pageSize: z.coerce.number().int().min(1).max(50).default(20),
});
