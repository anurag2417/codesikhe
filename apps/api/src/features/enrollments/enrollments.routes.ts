import { Router } from 'express';
import { asyncHandler } from '../../lib/asyncHandler.js';
import { authenticate } from '../../middleware/authenticate.js';
import { requireVerifiedEmail } from '../../middleware/requireVerifiedEmail.js';
import { validate } from '../../middleware/validate.js';
import { EnrollBodySchema } from './enrollments.schemas.js';
import { enroll, listMyEnrollments } from './enrollments.service.js';

export const enrollmentsRouter: Router = Router();

/**
 * POST /enrollments
 *
 * Enroll in a course. Free, idempotent. Requires a verified email.
 */
enrollmentsRouter.post(
    '/enrollments',
    authenticate,
    requireVerifiedEmail,
    validate({ body: EnrollBodySchema }),
    asyncHandler(async (req, res) => {
        const enrollment = await enroll(req.user!.id, req.body.courseId);
        res.status(201).json({ enrollment });
    }),
);

/**
 * GET /me/enrollments
 *
 * My enrolled courses, with progress counts.
 */
enrollmentsRouter.get(
    '/me/enrollments',
    authenticate,
    asyncHandler(async (req, res) => {
        const enrollments = await listMyEnrollments(req.user!.id);
        res.json({ enrollments });
    }),
);
