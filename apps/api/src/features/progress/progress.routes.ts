import { Router } from 'express';
import { asyncHandler } from '../../lib/asyncHandler.js';
import { authenticate } from '../../middleware/authenticate.js';
import { requireVerifiedEmail } from '../../middleware/requireVerifiedEmail.js';
import { validate } from '../../middleware/validate.js';
import { CourseIdQuerySchema, ItemIdParamSchema } from './progress.schemas.js';
import { completeReadingItem, getCourseProgress } from './progress.service.js';

export const progressRouter: Router = Router();

/**
 * GET /me/progress?courseId=...
 *
 * Detailed progress for one course the user is enrolled in.
 */
progressRouter.get(
    '/me/progress',
    authenticate,
    validate({ query: CourseIdQuerySchema }),
    asyncHandler(async (req, res) => {
        const courseId = String(req.query.courseId);
        const progress = await getCourseProgress(req.user!.id, courseId);
        res.json({ progress });
    }),
);

/**
 * POST /progress/items/:itemId/complete
 *
 * Mark a READING item complete. Requires enrollment.
 */
progressRouter.post(
    '/progress/items/:itemId/complete',
    authenticate,
    requireVerifiedEmail,
    validate({ params: ItemIdParamSchema }),
    asyncHandler(async (req, res) => {
        const itemId = String(req.params.itemId);
        const result = await completeReadingItem(req.user!.id, itemId);
        res.json(result);
    }),
);
