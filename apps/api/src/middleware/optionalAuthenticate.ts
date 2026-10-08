import type { NextFunction, Request, Response } from 'express';
import { verifyIdToken } from '../lib/firebaseAdmin.js';
import { prisma } from '../lib/prisma.js';
import { logger } from '../lib/logger.js';

/**
 * Like `authenticate` but does not reject anonymous requests.
 *
 * If a valid Bearer token is present, we load the User and attach it to
 * req.user. If the header is missing or the token is invalid, we simply
 * proceed with req.user undefined. Never throws.
 */
export async function optionalAuthenticate(
    req: Request,
    _res: Response,
    next: NextFunction,
): Promise<void> {
    const header = req.header('authorization');
    if (!header || !header.startsWith('Bearer ')) {
        next();
        return;
    }

    const token = header.slice('Bearer '.length).trim();
    if (!token) {
        next();
        return;
    }

    try {
        const decoded = await verifyIdToken(token);
        const user = await prisma.user.findUnique({
            where: { firebaseUid: decoded.uid },
        });
        if (user && !user.isDisabled) {
            req.user = user;
        }
    } catch (err) {
        // Silently ignore — this is a best-effort enrichment.
        logger.debug({ err }, 'optionalAuthenticate: token ignored');
    }

    next();
}
