import { Router } from 'express';
import rateLimit, { ipKeyGenerator } from 'express-rate-limit';
import type { Request } from 'express';
import { asyncHandler } from '../../lib/asyncHandler.js';
import { authenticate } from '../../middleware/authenticate.js';
import { requireVerifiedEmail } from '../../middleware/requireVerifiedEmail.js';
import { validate } from '../../middleware/validate.js';
import { env } from '../../config/env.js';
import { CreateSubmissionBodySchema } from '@codesikhe/shared';
import { ListSubmissionsQuerySchema, SubmissionIdParamSchema } from './submissions.schemas.js';
import { createSubmission, getSubmissionDetail, listMySubmissions } from './submissions.service.js';

function submitKey(req: Request): string {
    if (req.user?.id) return `user:${req.user.id}`;
    return ipKeyGenerator(req.ip ?? '');
}

/**
 * Submissions are expensive writes that must not be spammed. Per-user
 * when authenticated.
 */
const submitLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: 30,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    skip: () => env.NODE_ENV === 'development',
    keyGenerator: submitKey,
    message: {
        error: { code: 'TOO_MANY_REQUESTS', message: 'Too many submissions. Slow down.' },
    },
});

export const submissionsRouter: Router = Router();

submissionsRouter.post(
    '/submissions',
    authenticate,
    requireVerifiedEmail,
    submitLimiter,
    validate({ body: CreateSubmissionBodySchema }),
    asyncHandler(async (req, res) => {
        const result = await createSubmission(req.user!.id, req.body);
        res.status(201).json(result);
    }),
);

submissionsRouter.get(
    '/submissions',
    authenticate,
    validate({ query: ListSubmissionsQuerySchema }),
    asyncHandler(async (req, res) => {
        const parsed = ListSubmissionsQuerySchema.safeParse(req.query);
        const q = parsed.success ? parsed.data : { page: 1, pageSize: 20 };
        const result = await listMySubmissions(req.user!.id, q);
        res.json(result);
    }),
);

submissionsRouter.get(
    '/submissions/:id',
    authenticate,
    validate({ params: SubmissionIdParamSchema }),
    asyncHandler(async (req, res) => {
        const id = String(req.params.id);
        const submission = await getSubmissionDetail(req.user!.id, id);
        res.json({ submission });
    }),
);
