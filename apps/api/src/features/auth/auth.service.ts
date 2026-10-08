import { Prisma } from '@codesikhe/db';
import { prisma } from '../../lib/prisma.js';
import type { User } from '../../lib/prisma.js';
import type { DecodedIdToken } from '../../lib/firebaseAdmin.js';
import { env } from '../../config/env.js';
import { logger } from '../../lib/logger.js';
import { ConflictError, UnauthorizedError } from '../../lib/errors.js';

export interface SessionResult {
    user: User;
    created: boolean;
    promotedToOwner: boolean;
}

export async function handleSession(
    decoded: DecodedIdToken,
    body: { displayName?: string; photoUrl?: string },
): Promise<SessionResult> {
    const email = decoded.email?.toLowerCase();
    if (!email) {
        throw new UnauthorizedError('Firebase token is missing an email address');
    }

    const displayName = body.displayName ?? decoded.name ?? decoded.email?.split('@')[0] ?? null;
    const photoUrl = body.photoUrl ?? decoded.picture ?? null;

    // Reject disabled accounts before any write.
    const existing = await prisma.user.findUnique({
        where: { firebaseUid: decoded.uid },
    });
    if (existing?.isDisabled) {
        throw new UnauthorizedError('Account is disabled');
    }

    // If the email already belongs to a different firebaseUid, reject. First
    // account wins. This protects against account takeover via Firebase's
    // "same email, different provider" behavior.
    const emailOwner = await prisma.user.findUnique({
        where: { email },
        select: { id: true, firebaseUid: true, isDisabled: true },
    });
    if (emailOwner && emailOwner.firebaseUid !== decoded.uid) {
        logger.warn(
            { incomingUid: decoded.uid, existingUid: emailOwner.firebaseUid },
            'Login attempt with email that already belongs to another account',
        );
        throw new ConflictError(
            'This email is already registered with a different sign-in method. Sign in the original way.',
        );
    }

    // Owner promotion logic (only on first creation).
    let shouldPromote = false;
    if (!existing) {
        const ownerEmail = env.OWNER_EMAIL.toLowerCase();
        const emailMatches = email === ownerEmail;
        const emailVerified = decoded.email_verified === true;

        if (emailMatches && emailVerified) {
            const anyOwner = await prisma.user.findFirst({
                where: { role: 'OWNER' },
                select: { id: true },
            });
            shouldPromote = anyOwner === null;
        }
    }

    // Upsert by firebaseUid. Catch P2002 in case of a race where two requests
    // create the row at the same instant. On conflict, re-read and return.
    let user: User;
    try {
        user = await prisma.user.upsert({
            where: { firebaseUid: decoded.uid },
            create: {
                firebaseUid: decoded.uid,
                email,
                displayName,
                photoUrl,
                role: shouldPromote ? 'OWNER' : 'STUDENT',
            },
            update: {
                displayName,
                photoUrl,
            },
        });
    } catch (err) {
        if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
            // Lost a race. Re-read the row (created by the other request).
            const raced = await prisma.user.findUnique({
                where: { firebaseUid: decoded.uid },
            });
            if (!raced) {
                // It wasn't a race on firebaseUid — must be the email conflict,
                // which we already checked for. Something else is wrong.
                logger.error({ err, uid: decoded.uid }, 'Unhandled P2002 in session upsert');
                throw err;
            }
            user = raced;
        } else {
            throw err;
        }
    }

    if (shouldPromote && !existing) {
        logger.warn(
            { userId: user.id, email: user.email },
            'Promoted user to OWNER on first login',
        );
    }

    return {
        user,
        created: !existing,
        promotedToOwner: shouldPromote && !existing,
    };
}
