import { z } from 'zod';

export const ItemIdParamSchema = z.object({
    itemId: z.string().uuid('Invalid itemId'),
});

export const CourseIdQuerySchema = z.object({
    courseId: z.string().uuid('Invalid courseId'),
});
