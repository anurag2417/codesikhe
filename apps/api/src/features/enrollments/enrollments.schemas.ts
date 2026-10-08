import { z } from 'zod';

export const EnrollBodySchema = z.object({
    courseId: z.string().uuid('Invalid courseId'),
});

export type EnrollBody = z.infer<typeof EnrollBodySchema>;

export const CourseIdQuerySchema = z.object({
    courseId: z.string().uuid('Invalid courseId'),
});
