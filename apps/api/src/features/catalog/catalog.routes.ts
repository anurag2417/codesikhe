import { Router } from 'express';
import { asyncHandler } from '../../lib/asyncHandler.js';
import { validate } from '../../middleware/validate.js';
import { SlugParamSchema } from './catalog.schemas.js';
import { getCourseBySlug, getRoadmapBySlug, listPublishedRoadmaps } from './catalog.service.js';

export const catalogRouter: Router = Router();

/**
 * GET /roadmaps
 *
 * List all PUBLISHED roadmaps. Public — no auth required.
 */
catalogRouter.get(
    '/roadmaps',
    asyncHandler(async (_req, res) => {
        const roadmaps = await listPublishedRoadmaps();
        res.json({ roadmaps });
    }),
);

/**
 * GET /roadmaps/:slug
 *
 * Roadmap detail with levels and courses. Public.
 */
catalogRouter.get(
    '/roadmaps/:slug',
    validate({ params: SlugParamSchema }),
    asyncHandler(async (req, res) => {
        const slug = String(req.params.slug);
        const roadmap = await getRoadmapBySlug(slug);
        res.json({ roadmap });
    }),
);

/**
 * GET /courses/:slug
 *
 * Course detail with modules and item summaries. Public.
 */
catalogRouter.get(
    '/courses/:slug',
    validate({ params: SlugParamSchema }),
    asyncHandler(async (req, res) => {
        const slug = String(req.params.slug);
        const course = await getCourseBySlug(slug);
        res.json({ course });
    }),
);
