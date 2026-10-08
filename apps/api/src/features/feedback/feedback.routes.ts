import { Router } from 'express';
import { z } from 'zod';
import { asyncHandler } from '../../lib/asyncHandler.js';
import { authenticate } from '../../middleware/authenticate.js';
import { requireVerifiedEmail } from '../../middleware/requireVerifiedEmail.js';
import { validate } from '../../middleware/validate.js';
import { prisma } from '../../lib/prisma.js';

const CreateFeedbackBodySchema = z.object({
    targetType: z.enum(['PROBLEM', 'MCQ', 'COURSE', 'ITEM', 'OTHER']),
    targetId: z.string().min(1).max(120),
    kind: z.enum(['LIKE', 'DISLIKE', 'REPORT']),
    message: z.string().max(2000).optional(),
});

export const feedbackRouter: Router = Router();

feedbackRouter.post(
    '/feedback',
    authenticate,
    requireVerifiedEmail,
    validate({ body: CreateFeedbackBodySchema }),
    asyncHandler(async (req, res) => {
        const row = await prisma.feedback.create({
            data: {
                userId: req.user!.id,
                targetType: req.body.targetType,
                targetId: req.body.targetId,
                kind: req.body.kind,
                message: req.body.message ?? null,
            },
        });
        res.status(201).json({ id: row.id });
    }),
);
