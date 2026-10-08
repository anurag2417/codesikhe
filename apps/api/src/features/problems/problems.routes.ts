import { Router } from 'express';
import rateLimit, { ipKeyGenerator } from 'express-rate-limit';
import type { Request } from 'express';
import { asyncHandler } from '../../lib/asyncHandler.js';
import { authenticate } from '../../middleware/authenticate.js';
import { requireVerifiedEmail } from '../../middleware/requireVerifiedEmail.js';
import { validate } from '../../middleware/validate.js';
import { env } from '../../config/env.js';
import { optionalAuthenticate } from '../../middleware/optionalAuthenticate.js';
import { ProblemCodeParamSchema, ProblemListQuerySchema } from './problems.schemas.js';
import { getJudgeTests, getProblemByCode, listProblems } from './problems.service.js';

function judgeTestsKey(req: Request): string {
    if (req.user?.id) return `user:${req.user.id}`;
    return ipKeyGenerator(req.ip ?? '');
}

const judgeTestsLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: 30,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    skip: () => env.NODE_ENV === 'development',
    keyGenerator: judgeTestsKey,
    message: {
        error: {
            code: 'TOO_MANY_REQUESTS',
            message: 'Too many judge-test requests. Slow down.',
        },
    },
});

export const problemsRouter: Router = Router();

problemsRouter.get(
    '/problems',
    optionalAuthenticate,
    asyncHandler(async (req, res) => {
        // Parse directly from the raw query. Express 5's req.query is a getter
        // that we can't mutate, so we take a fresh parse here. The schema
        // coerces numbers and applies defaults.
        const rawQuery: Record<string, unknown> = {};
        for (const [key, value] of Object.entries(req.query)) {
            rawQuery[key] = value;
        }

        const parsed = ProblemListQuerySchema.safeParse(rawQuery);
        if (!parsed.success) {
            res.status(400).json({
                error: {
                    code: 'VALIDATION_ERROR',
                    message: 'Invalid query',
                    details: parsed.error.issues.map((i) => ({
                        path: i.path,
                        message: i.message,
                    })),
                    requestId: req.id,
                },
            });
            return;
        }

        const q = parsed.data;

        const tags = q.tags
            ? q.tags
                  .split(',')
                  .map((t) => t.trim())
                  .filter((t) => t.length > 0)
            : undefined;

        const result = await listProblems({
            tags,
            minDifficulty: q.minDifficulty,
            maxDifficulty: q.maxDifficulty,
            search: q.search,
            page: q.page,
            pageSize: q.pageSize,
            userId: req.user?.id,
        });

        res.json(result);
    }),
);

problemsRouter.get(
    '/problems/:code',
    optionalAuthenticate,
    validate({ params: ProblemCodeParamSchema }),
    asyncHandler(async (req, res) => {
        const code = String(req.params.code);
        const problem = await getProblemByCode(code, req.user?.id);
        res.json({ problem });
    }),
);

problemsRouter.get(
    '/problems/:code/judge-tests',
    authenticate,
    requireVerifiedEmail,
    judgeTestsLimiter,
    validate({ params: ProblemCodeParamSchema }),
    asyncHandler(async (req, res) => {
        res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
        const code = String(req.params.code);
        const result = await getJudgeTests(code);
        res.json(result);
    }),
);
