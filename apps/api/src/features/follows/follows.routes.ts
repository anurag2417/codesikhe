import { Router } from 'express';
import { prisma } from '../../lib/prisma.js';
import { asyncHandler } from '../../lib/asyncHandler.js';
import { authenticate } from '../../middleware/authenticate.js';
import { requireVerifiedEmail } from '../../middleware/requireVerifiedEmail.js';
import { validate } from '../../middleware/validate.js';
import { z } from 'zod';
import { PUBLISHED_ROADMAP } from '../../lib/visibility.js';
import { NotFoundError } from '../../lib/errors.js';

const RoadmapIdParamSchema = z.object({
    id: z.string().uuid('Invalid roadmap id'),
});

export const followsRouter: Router = Router();

/**
 * POST /roadmaps/:id/follow
 * Idempotent.
 */
followsRouter.post(
    '/roadmaps/:id/follow',
    authenticate,
    requireVerifiedEmail,
    validate({ params: RoadmapIdParamSchema }),
    asyncHandler(async (req, res) => {
        const roadmapId = String(req.params.id);

        const roadmap = await prisma.roadmap.findFirst({
            where: { id: roadmapId, ...PUBLISHED_ROADMAP },
            select: { id: true },
        });
        if (!roadmap) throw new NotFoundError('Roadmap not found');

        await prisma.roadmapFollow.upsert({
            where: { userId_roadmapId: { userId: req.user!.id, roadmapId } },
            create: { userId: req.user!.id, roadmapId },
            update: {},
        });

        res.json({ following: true });
    }),
);

/**
 * DELETE /roadmaps/:id/follow
 * Idempotent.
 */
followsRouter.delete(
    '/roadmaps/:id/follow',
    authenticate,
    validate({ params: RoadmapIdParamSchema }),
    asyncHandler(async (req, res) => {
        const roadmapId = String(req.params.id);

        await prisma.roadmapFollow.deleteMany({
            where: { userId: req.user!.id, roadmapId },
        });

        res.json({ following: false });
    }),
);

/**
 * GET /me/follows
 * Returns the list of roadmap ids the user follows.
 */
followsRouter.get(
    '/me/follows',
    authenticate,
    asyncHandler(async (req, res) => {
        const rows = await prisma.roadmapFollow.findMany({
            where: { userId: req.user!.id },
            select: { roadmapId: true },
        });
        res.json({ roadmapIds: rows.map((r) => r.roadmapId) });
    }),
);
