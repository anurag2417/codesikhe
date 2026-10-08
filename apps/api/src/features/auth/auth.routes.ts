import { Router } from 'express';
import { verifyIdToken } from '../../lib/firebaseAdmin.js';
import { UnauthorizedError } from '../../lib/errors.js';
import { authenticate } from '../../middleware/authenticate.js';
import { authLimiter } from '../../middleware/rateLimit.js';
import { validate } from '../../middleware/validate.js';
import { SessionBodySchema } from './auth.schemas.js';
import { handleSession } from './auth.service.js';

export const authRouter: Router = Router();

/**
 * POST /auth/session
 *
 * Called by the web app immediately after Firebase Auth completes a sign-in.
 * Verifies the ID token, creates or refreshes the User row, and returns the
 * profile.
 *
 * Note: this route does NOT use the `authenticate` middleware — that would
 * require the User row to already exist. Instead, we verify the token
 * directly here so we can create the row on first login.
 */
authRouter.post(
    '/auth/session',
    authLimiter,
    validate({ body: SessionBodySchema }),
    async (req, res, next) => {
        try {
            const header = req.header('authorization');
            if (!header || !header.startsWith('Bearer ')) {
                throw new UnauthorizedError('Missing Authorization header');
            }
            const token = header.slice('Bearer '.length).trim();
            if (!token) throw new UnauthorizedError('Empty bearer token');

            const decoded = await verifyIdToken(token);

            const result = await handleSession(decoded, req.body);

            res.json({
                user: result.user,
                created: result.created,
                promotedToOwner: result.promotedToOwner,
            });
        } catch (err) {
            next(err);
        }
    },
);

/**
 * GET /auth/me
 *
 * Quick "who am I" endpoint for the web app on page load. Same shape as
 * GET /users/me but lives under /auth for convenience.
 */
authRouter.get('/auth/me', authenticate, (req, res) => {
    res.json({ user: req.user });
});
