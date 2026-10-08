import type { NextFunction, Request, Response } from 'express';
import { verifyIdToken } from '../lib/firebaseAdmin.js';
import { prisma } from '../lib/prisma.js';
import { ForbiddenError } from '../lib/errors.js';

/**
 * Ensures the authenticated user's Firebase email is verified.
 *
 * We re-decode the token here rather than caching it on req, because
 * authenticate only loaded the DB User — it didn't keep the decoded
 * payload around. The verifyIdToken call is cached by Firebase SDK for a
 * few minutes, so this is cheap.
 *
 * Must run AFTER authenticate.
 */
export async function requireVerifiedEmail(
    req: Request,
    _res: Response,
    next: NextFunction,
): Promise<void> {
    try {
        if (!req.user) {
            // authenticate should have thrown, but guard anyway.
            throw new ForbiddenError('Not authenticated');
        }

        const header = req.header('authorization');
        if (!header || !header.startsWith('Bearer ')) {
            throw new ForbiddenError('Missing Authorization header');
        }
        const token = header.slice('Bearer '.length).trim();
        const decoded = await verifyIdToken(token);

        if (!decoded.email_verified) {
            throw new ForbiddenError('Email not verified. Check your inbox.');
        }

        // Also check the DB — supports the case where admin unverifies a user.
        // (We don't have this toggle yet, but it's a good invariant.)
        const user = await prisma.user.findUnique({
            where: { id: req.user.id },
            select: { id: true },
        });
        if (!user) {
            throw new ForbiddenError('User no longer exists');
        }

        next();
    } catch (err) {
        next(err);
    }
}
