import { prisma } from '../../lib/prisma.js';
import type { User } from '../../lib/prisma.js';
import { deleteFirebaseUser, verifyIdToken } from '../../lib/firebaseAdmin.js';
import { ConflictError, ForbiddenError, NotFoundError } from '../../lib/errors.js';
import { logger } from '../../lib/logger.js';
import { reportError } from '../../lib/sentry.js';

const RECENT_LOGIN_WINDOW_SECONDS = 5 * 60;

/**
 * Update the user's displayName. This is the only user-editable field.
 */
export async function updateProfile(userId: string, displayName: string): Promise<User> {
    return prisma.user.update({
        where: { id: userId },
        data: { displayName },
    });
}

export interface DeleteResult {
    deletedRows: {
        enrollments: number;
        progress: number;
        submissions: number;
        mcqAttempts: number;
        bookmarks: number;
        xpLogs: number;
        roadmapFollows: number;
        skillTestAttempts: number;
        certificates: number;
        feedback: number;
        aiUsage: number;
    };
    firebaseDeleted: boolean;
}

/**
 * Delete a user account.
 *
 * Order matters:
 *   1. Verify the token's auth_time is recent (stolen-session defense).
 *   2. Block deletion if this is the last OWNER.
 *   3. Delete DB rows in one transaction. This erases personal data.
 *   4. Delete the Firebase user. If this fails, log + Sentry but do NOT
 *      roll back — the personal data is already gone.
 *
 * AuditLog rows are preserved; their actorId is set to NULL by the FK.
 */
export async function deleteAccount(
    userId: string,
    firebaseUid: string,
    idToken: string,
): Promise<DeleteResult> {
    // --- 1. Recent-login check ---
    const decoded = await verifyIdToken(idToken);
    const now = Math.floor(Date.now() / 1000);
    const authTime = decoded.auth_time ?? 0;
    if (now - authTime > RECENT_LOGIN_WINDOW_SECONDS) {
        throw new ForbiddenError(
            'For security, please sign in again before deleting your account.',
        );
    }

    // --- 2. Last-OWNER check ---
    const me = await prisma.user.findUnique({
        where: { id: userId },
        select: { role: true },
    });
    if (!me) throw new NotFoundError('User not found');

    if (me.role === 'OWNER') {
        const ownerCount = await prisma.user.count({ where: { role: 'OWNER' } });
        if (ownerCount <= 1) {
            throw new ConflictError('Cannot delete the last OWNER. Promote another user first.');
        }
    }

    // --- 3. Delete DB rows in one transaction ---
    // Most relations cascade automatically from the User delete. We count the
    // rows first so we can report exactly what was erased.
    const counts = await prisma.$transaction(async (tx) => {
        const enrollments = await tx.enrollment.count({ where: { userId } });
        const progress = await tx.progress.count({ where: { userId } });
        const submissions = await tx.submission.count({ where: { userId } });
        const mcqAttempts = await tx.mcqAttempt.count({ where: { userId } });
        const bookmarks = await tx.bookmark.count({ where: { userId } });
        const xpLogs = await tx.xpLog.count({ where: { userId } });
        const roadmapFollows = await tx.roadmapFollow.count({ where: { userId } });
        const skillTestAttempts = await tx.skillTestAttempt.count({ where: { userId } });
        const certificates = await tx.certificate.count({ where: { userId } });
        const feedback = await tx.feedback.count({ where: { userId } });
        const aiUsage = await tx.aiUsage.count({ where: { userId } });

        // The User delete cascades to all of the above. AuditLog.actorId is
        // onDelete: SetNull so admin history survives.
        await tx.user.delete({ where: { id: userId } });

        return {
            enrollments,
            progress,
            submissions,
            mcqAttempts,
            bookmarks,
            xpLogs,
            roadmapFollows,
            skillTestAttempts,
            certificates,
            feedback,
            aiUsage,
        };
    });

    // --- 4. Delete Firebase user (best-effort) ---
    let firebaseDeleted = false;
    try {
        await deleteFirebaseUser(firebaseUid);
        firebaseDeleted = true;
    } catch (err) {
        logger.error(
            { err, userId, firebaseUid },
            'Failed to delete Firebase user after DB rows were erased',
        );
        reportError(err, { userId, firebaseUid, stage: 'firebase-delete' });
        // Do not throw — the personal data is gone, that's the important part.
    }

    return { deletedRows: counts, firebaseDeleted };
}
