import { Router } from 'express';
import { z } from 'zod';
import { asyncHandler } from '../../lib/asyncHandler.js';
import { authenticate } from '../../middleware/authenticate.js';
import { requireVerifiedEmail } from '../../middleware/requireVerifiedEmail.js';
import { optionalAuthenticate } from '../../middleware/optionalAuthenticate.js';
import { validate } from '../../middleware/validate.js';
import { AnswerMcqBodySchema } from '@codesikhe/shared';
import { answerMcq, getMcqByCode } from './mcqs.service.js';

const McqCodeParamSchema = z.object({
    code: z.string().regex(/^Q\d{4,}$/, 'Invalid MCQ code'),
});

export const mcqsRouter: Router = Router();

mcqsRouter.get(
    '/mcqs/:code',
    optionalAuthenticate,
    validate({ params: McqCodeParamSchema }),
    asyncHandler(async (req, res) => {
        const code = String(req.params.code);
        const mcq = await getMcqByCode(code, req.user?.id);
        res.json({ mcq });
    }),
);

mcqsRouter.post(
    '/mcqs/:code/answer',
    authenticate,
    requireVerifiedEmail,
    validate({ params: McqCodeParamSchema, body: AnswerMcqBodySchema }),
    asyncHandler(async (req, res) => {
        const code = String(req.params.code);
        const result = await answerMcq(req.user!.id, code, req.body.selected);
        res.json(result);
    }),
);
