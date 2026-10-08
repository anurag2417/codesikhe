import { Router } from 'express';
import { z } from 'zod';
import { asyncHandler } from '../../lib/asyncHandler.js';
import { authenticate } from '../../middleware/authenticate.js';
import { requireVerifiedEmail } from '../../middleware/requireVerifiedEmail.js';
import { validate } from '../../middleware/validate.js';
import { prisma } from '../../lib/prisma.js';
import { NotFoundError } from '../../lib/errors.js';
import { PUBLISHED_PROBLEM, PUBLISHED_MCQ } from '../../lib/visibility.js';

const BookmarkBodySchema = z
    .object({
        problemCode: z
            .string()
            .regex(/^P\d{4,}$/)
            .optional(),
        mcqCode: z
            .string()
            .regex(/^Q\d{4,}$/)
            .optional(),
    })
    .refine((v) => Boolean(v.problemCode) !== Boolean(v.mcqCode), {
        message: 'Provide exactly one of problemCode or mcqCode',
    });

export const bookmarksRouter: Router = Router();

bookmarksRouter.get(
    '/bookmarks',
    authenticate,
    asyncHandler(async (req, res) => {
        const rows = await prisma.bookmark.findMany({
            where: { userId: req.user!.id },
            orderBy: { createdAt: 'desc' },
            include: {
                problem: { select: { code: true, title: true } },
                mcq: { select: { code: true } },
            },
        });
        const bookmarks = rows.map((b) => ({
            id: b.id,
            createdAt: b.createdAt.toISOString(),
            problemCode: b.problem?.code ?? null,
            problemTitle: b.problem?.title ?? null,
            mcqCode: b.mcq?.code ?? null,
        }));
        res.json({ bookmarks });
    }),
);

bookmarksRouter.post(
    '/bookmarks',
    authenticate,
    requireVerifiedEmail,
    validate({ body: BookmarkBodySchema }),
    asyncHandler(async (req, res) => {
        const userId = req.user!.id;

        if (req.body.problemCode) {
            const problem = await prisma.problem.findFirst({
                where: { code: req.body.problemCode, ...PUBLISHED_PROBLEM },
                select: { id: true },
            });
            if (!problem) throw new NotFoundError('Problem not found');

            await prisma.bookmark.upsert({
                where: { userId_problemId: { userId, problemId: problem.id } },
                create: { userId, problemId: problem.id },
                update: {},
            });
            res.json({ bookmarked: true });
            return;
        }

        const mcq = await prisma.mcq.findFirst({
            where: { code: req.body.mcqCode, ...PUBLISHED_MCQ },
            select: { id: true },
        });
        if (!mcq) throw new NotFoundError('MCQ not found');

        await prisma.bookmark.upsert({
            where: { userId_mcqId: { userId, mcqId: mcq.id } },
            create: { userId, mcqId: mcq.id },
            update: {},
        });
        res.json({ bookmarked: true });
    }),
);

bookmarksRouter.delete(
    '/bookmarks',
    authenticate,
    validate({ body: BookmarkBodySchema }),
    asyncHandler(async (req, res) => {
        const userId = req.user!.id;

        if (req.body.problemCode) {
            await prisma.bookmark.deleteMany({
                where: { userId, problem: { code: req.body.problemCode } },
            });
        } else {
            await prisma.bookmark.deleteMany({
                where: { userId, mcq: { code: req.body.mcqCode } },
            });
        }
        res.json({ bookmarked: false });
    }),
);
