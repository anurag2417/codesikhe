import { prisma } from '../../lib/prisma.js';
import { PUBLISHED_COURSE } from '../../lib/visibility.js';
import { NotFoundError } from '../../lib/errors.js';
import type { EnrollmentSummary } from '@codesikhe/shared';

/**
 * Enroll in a course. Free, idempotent.
 *
 * Idempotency: if the user is already enrolled, return the existing row
 * without an error. This matches the UX — clicking "Enroll" twice should
 * not produce an error.
 */
export async function enroll(userId: string, courseId: string): Promise<EnrollmentSummary> {
    const course = await prisma.course.findFirst({
        where: { id: courseId, ...PUBLISHED_COURSE },
        select: { id: true, slug: true, title: true, type: true },
    });
    if (!course) {
        throw new NotFoundError('Course not found');
    }

    // Upsert: create if missing, otherwise no-op. We use `update: {}` so an
    // existing row is untouched (don't reset completedAt).
    await prisma.enrollment.upsert({
        where: { userId_courseId: { userId, courseId } },
        create: { userId, courseId },
        update: {},
    });

    return await getEnrollmentSummary(userId, courseId);
}

/**
 * Get one enrollment with current progress counts.
 */
async function getEnrollmentSummary(userId: string, courseId: string): Promise<EnrollmentSummary> {
    const enrollment = await prisma.enrollment.findUnique({
        where: { userId_courseId: { userId, courseId } },
        include: {
            course: {
                select: {
                    id: true,
                    slug: true,
                    title: true,
                    type: true,
                    modules: {
                        select: {
                            items: {
                                select: { id: true },
                            },
                        },
                    },
                },
            },
        },
    });

    if (!enrollment) {
        throw new NotFoundError('Enrollment not found');
    }

    const itemIds = enrollment.course.modules.flatMap((m) => m.items.map((i) => i.id));
    const total = itemIds.length;
    const completed = await prisma.progress.count({
        where: {
            userId,
            itemId: { in: itemIds },
            status: 'COMPLETED',
        },
    });

    return {
        id: enrollment.id,
        courseId: enrollment.course.id,
        courseSlug: enrollment.course.slug,
        courseTitle: enrollment.course.title,
        courseType: enrollment.course.type,
        status: enrollment.status,
        enrolledAt: enrollment.enrolledAt.toISOString(),
        completedAt: enrollment.completedAt?.toISOString() ?? null,
        completedCount: completed,
        totalCount: total,
    };
}

/**
 * List all my enrollments, with progress for each.
 *
 * Perf: for a user with many enrollments this does N+1 queries. At our
 * scale it's fine. If it becomes a hotspot, batch the progress count.
 */
export async function listMyEnrollments(userId: string): Promise<EnrollmentSummary[]> {
    const rows = await prisma.enrollment.findMany({
        where: { userId },
        orderBy: { enrolledAt: 'desc' },
        include: {
            course: {
                select: {
                    id: true,
                    slug: true,
                    title: true,
                    type: true,
                    modules: {
                        select: {
                            items: { select: { id: true } },
                        },
                    },
                },
            },
        },
    });

    const summaries: EnrollmentSummary[] = [];
    for (const enrollment of rows) {
        const itemIds = enrollment.course.modules.flatMap((m) => m.items.map((i) => i.id));
        const completed = await prisma.progress.count({
            where: {
                userId,
                itemId: { in: itemIds },
                status: 'COMPLETED',
            },
        });
        summaries.push({
            id: enrollment.id,
            courseId: enrollment.course.id,
            courseSlug: enrollment.course.slug,
            courseTitle: enrollment.course.title,
            courseType: enrollment.course.type,
            status: enrollment.status,
            enrolledAt: enrollment.enrolledAt.toISOString(),
            completedAt: enrollment.completedAt?.toISOString() ?? null,
            completedCount: completed,
            totalCount: itemIds.length,
        });
    }
    return summaries;
}

/**
 * After a progress change, check whether the enrollment should transition
 * to COMPLETED. Called by the progress service.
 */
export async function maybeCompleteEnrollment(userId: string, courseId: string): Promise<void> {
    const enrollment = await prisma.enrollment.findUnique({
        where: { userId_courseId: { userId, courseId } },
        select: { id: true, status: true },
    });
    if (!enrollment || enrollment.status === 'COMPLETED') return;

    const modules = await prisma.module.findMany({
        where: { courseId },
        select: { items: { select: { id: true } } },
    });
    const itemIds = modules.flatMap((m) => m.items.map((i) => i.id));
    if (itemIds.length === 0) return;

    const completed = await prisma.progress.count({
        where: {
            userId,
            itemId: { in: itemIds },
            status: 'COMPLETED',
        },
    });

    if (completed >= itemIds.length) {
        await prisma.enrollment.update({
            where: { id: enrollment.id },
            data: { status: 'COMPLETED', completedAt: new Date() },
        });
    }
}
