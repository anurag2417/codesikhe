import type { NextFunction, Request, Response } from 'express';
import { verifyIdToken } from '../lib/firebaseAdmin.js';
import { prisma } from '../lib/prisma.js';
import { UnauthorizedError } from '../lib/errors.js';
import { logger } from '../lib/logger.js';

/**
 * Verifies the Firebase ID token in the Authorization header, loads the
 * matching User, and attaches it to req.user.
 *
 * Rejects with 401 if:
 *   - No Authorization header
 *   - Header isn't "Bearer <token>"
 *   - Token is invalid, expired, or revoked
 *   - No User row exists for the token's uid (user must have called /auth/session first)
 *   - User is disabled
 */
export async function authenticate(
    req: Request,
    _res: Response,
    next: NextFunction,
): Promise<void> {
    try {
        const header = req.header('authorization');
        if (!header || !header.startsWith('Bearer ')) {
            throw new UnauthorizedError('Missing or malformed Authorization header');
        }

        const token = header.slice('Bearer '.length).trim();
        if (!token) {
            throw new UnauthorizedError('Empty bearer token');
        }

        const decoded = await verifyIdToken(token);

        const user = await prisma.user.findUnique({
            where: { firebaseUid: decoded.uid },
        });

        if (!user) {
            throw new UnauthorizedError('User not registered. Call POST /auth/session first.');
        }

        if (user.isDisabled) {
            throw new UnauthorizedError('Account is disabled');
        }

        req.user = user;
        next();
    } catch (err) {
        // Firebase errors have a `code` field like 'auth/id-token-expired'.
        // Distinguish token errors from our own from real bugs.
        if (
            err instanceof Error &&
            'code' in err &&
            typeof err.code === 'string' &&
            err.code.startsWith('auth/')
        ) {
            logger.warn({ code: err.code }, 'Firebase token verification failed');
            next(new UnauthorizedError('Invalid or expired token'));
            return;
        }
        next(err);
    }
}
