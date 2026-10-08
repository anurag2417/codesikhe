import { Router } from 'express';
import { z } from 'zod';
import { asyncHandler } from '../../lib/asyncHandler.js';
import { authenticate } from '../../middleware/authenticate.js';
import { validate } from '../../middleware/validate.js';
import { getItemContext } from './items.service.js';

const ItemIdParamSchema = z.object({
    itemId: z.string().uuid('Invalid itemId'),
});

export const itemsRouter: Router = Router();

/**
 * GET /items/:itemId
 *
 * Full item content with course context. Requires enrollment.
 * Returns:
 *   - readingMarkdown for READING items
 *   - problemCode for CODING items (fetch full problem via /problems/:code)
 *   - mcqCode for MCQ items (fetch full MCQ via /mcqs/:code)
 */
itemsRouter.get(
    '/items/:itemId',
    authenticate,
    validate({ params: ItemIdParamSchema }),
    asyncHandler(async (req, res) => {
        const itemId = String(req.params.itemId);
        const context = await getItemContext(req.user!.id, itemId);
        res.json(context);
    }),
);
