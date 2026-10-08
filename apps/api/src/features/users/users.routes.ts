import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { requireVerifiedEmail } from '../../middleware/requireVerifiedEmail.js';
import { accountDeleteLimiter, profileUpdateLimiter } from '../../middleware/rateLimit.js';
import { validate } from '../../middleware/validate.js';
import { UnauthorizedError } from '../../lib/errors.js';
import { DeleteAccountBodySchema, UpdateProfileBodySchema } from './users.schemas.js';
import { deleteAccount, updateProfile } from './users.service.js';

export const usersRouter: Router = Router();

/**
 * GET /users/me
 *
 * Returns the authenticated user's profile.
 */
usersRouter.get('/users/me', authenticate, (req, res) => {
    res.json({ user: req.user });
});

/**
 * PATCH /users/me
 *
 * Update displayName. This is what appears on certificates.
 */
usersRouter.patch(
    '/users/me',
    authenticate,
    requireVerifiedEmail,
    profileUpdateLimiter,
    validate({ body: UpdateProfileBodySchema }),
    async (req, res, next) => {
        try {
            const user = await updateProfile(req.user!.id, req.body.displayName);
            res.json({ user });
        } catch (err) {
            next(err);
        }
    },
);

/**
 * DELETE /users/me
 *
 * Full account erasure. Requires the token's auth_time to be within 5 minutes.
 * Blocked for the last OWNER.
 */
usersRouter.delete(
    '/users/me',
    authenticate,
    requireVerifiedEmail,
    accountDeleteLimiter,
    validate({ body: DeleteAccountBodySchema }),
    async (req, res, next) => {
        try {
            const header = req.header('authorization');
            if (!header || !header.startsWith('Bearer ')) {
                throw new UnauthorizedError('Missing Authorization header');
            }
            const token = header.slice('Bearer '.length).trim();

            const result = await deleteAccount(req.user!.id, req.user!.firebaseUid, token);

            res.json({
                deleted: true,
                deletedRows: result.deletedRows,
                firebaseDeleted: result.firebaseDeleted,
            });
        } catch (err) {
            next(err);
        }
    },
);
