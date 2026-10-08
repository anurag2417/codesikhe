import { z } from 'zod';

/**
 * Common path params for slug-based lookups.
 */
export const SlugParamSchema = z.object({
    slug: z
        .string()
        .min(1, 'Slug is required')
        .max(120, 'Slug too long')
        .regex(/^[a-z0-9-]+$/, 'Slug must be lowercase letters, numbers, and dashes'),
});

export const IdParamSchema = z.object({
    id: z.string().uuid('Invalid id'),
});
