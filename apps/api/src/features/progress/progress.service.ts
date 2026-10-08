import { prisma } from '../../lib/prisma.js';
import { BadRequestError, ForbiddenError, NotFoundError } from '../../lib/errors.js';
import type { CourseProgress, ItemProgress } from '@codesikhe/shared';
import { maybeCompleteEnrollment } from '../enrollments/enrollments.service.js';

/**
 * Get detailed progress for a course the user is enrolled in.
 * Throws 403 if the user isn't enrolled.
 */
export async function getCourseProgress(userId: string, courseId: string): Promise<CourseProgress> {
    const enrollment = await prisma.enrollment.findUnique({
        where: { userId_courseId: { userId, courseId } },
        select: { id: true },
    });
    if (!enrollment) {
        throw new ForbiddenError('You are not enrolled in this course');
    }

    const modules = await prisma.module.findMany({
        where: { courseId },
        select: { items: { select: { id: true } } },
    });
    const itemIds = modules.flatMap((m) => m.items.map((i) => i.id));

    const progressRows = await prisma.progress.findMany({
        where: { userId, itemId: { in: itemIds } },
    });

    const byItemId = new Map(progressRows.map((p) => [p.itemId, p]));

    const items: ItemProgress[] = itemIds.map((itemId) => {
        const row = byItemId.get(itemId);
        return {
            itemId,
            status: row?.status ?? 'NOT_STARTED',
            attempts: row?.attempts ?? 0,
            completedAt: row?.completedAt?.toISOString() ?? null,
        };
    });

    return {
        courseId,
        totalItems: itemIds.length,
        completedItems: items.filter((i) => i.status === 'COMPLETED').length,
        items,
    };
}

/**
 * Mark a READING item complete. Idempotent.
 *
 * Only READING items can be completed through this endpoint. MCQ and CODING
 * items are completed by their own flows (POST /mcqs/:code/answer and the
 * submission flow in Phase 7).
 */
export async function completeReadingItem(
    userId: string,
    itemId: string,
): Promise<{ courseId: string; completed: boolean }> {
    const item = await prisma.item.findUnique({
        where: { id: itemId },
        select: {
            id: true,
            type: true,
            module: { select: { courseId: true } },
        },
    });

    if (!item) throw new NotFoundError('Item not found');

    if (item.type !== 'READING') {
        throw new BadRequestError('Only READING items can be completed via this endpoint');
    }

    const courseId = item.module.courseId;

    // Enrollment check
    const enrollment = await prisma.enrollment.findUnique({
        where: { userId_courseId: { userId, courseId } },
        select: { id: true },
    });
    if (!enrollment) {
        throw new ForbiddenError('You must enroll in the course first');
    }

    // Upsert. First time creates; subsequent calls bump attempts but keep
    // completedAt stable.
    const existing = await prisma.progress.findUnique({
        where: { userId_itemId: { userId, itemId } },
    });

    if (existing?.status === 'COMPLETED') {
        // Idempotent — no-op, no attempt bump.
        return { courseId, completed: true };
    }

    await prisma.progress.upsert({
        where: { userId_itemId: { userId, itemId } },
        create: {
            userId,
            itemId,
            status: 'COMPLETED',
            attempts: 1,
            completedAt: new Date(),
        },
        update: {
            status: 'COMPLETED',
            attempts: { increment: 1 },
            completedAt: new Date(),
        },
    });

    // Check whether this completed the whole course.
    await maybeCompleteEnrollment(userId, courseId);

    return { courseId, completed: true };
}
