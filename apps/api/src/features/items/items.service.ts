import { prisma } from '../../lib/prisma.js';
import { ForbiddenError, NotFoundError } from '../../lib/errors.js';

export interface ItemContext {
    item: {
        id: string;
        type: 'READING' | 'MCQ' | 'CODING';
        orderIndex: number;
        groupTitle: string | null;
        title: string;
        readingMarkdown: string | null;
        problemCode: string | null;
        mcqCode: string | null;
    };
    module: {
        id: string;
        title: string;
        orderIndex: number;
    };
    course: {
        id: string;
        slug: string;
        title: string;
        type: 'LEARN' | 'PRACTICE' | 'SKILL_TEST';
    };
    /** Ordered list of item ids in the course — for prev/next navigation. */
    siblings: string[];
}

/**
 * Fetch a single item with its course context, gated on enrollment.
 *
 * Rules:
 *   - The item's course must be PUBLISHED.
 *   - The item's linked problem/mcq (if any) must be PUBLISHED.
 *   - The user must be enrolled in the course.
 */
export async function getItemContext(userId: string, itemId: string): Promise<ItemContext> {
    const item = await prisma.item.findUnique({
        where: { id: itemId },
        include: {
            module: {
                include: {
                    course: {
                        include: {
                            modules: {
                                orderBy: { orderIndex: 'asc' },
                                include: {
                                    items: {
                                        orderBy: { orderIndex: 'asc' },
                                        select: { id: true },
                                    },
                                },
                            },
                        },
                    },
                },
            },
            problem: { select: { code: true, status: true } },
            mcq: { select: { code: true, status: true } },
        },
    });

    if (!item) throw new NotFoundError('Item not found');

    const course = item.module.course;

    if (course.status !== 'PUBLISHED') {
        throw new NotFoundError('Item not found');
    }
    if (item.type === 'CODING' && item.problem?.status !== 'PUBLISHED') {
        throw new NotFoundError('Item not found');
    }
    if (item.type === 'MCQ' && item.mcq?.status !== 'PUBLISHED') {
        throw new NotFoundError('Item not found');
    }

    const enrollment = await prisma.enrollment.findUnique({
        where: { userId_courseId: { userId, courseId: course.id } },
        select: { id: true },
    });
    if (!enrollment) {
        throw new ForbiddenError('You must enroll in the course to view this item');
    }

    const siblings = course.modules.flatMap((m) => m.items.map((i) => i.id));

    return {
        item: {
            id: item.id,
            type: item.type,
            orderIndex: item.orderIndex,
            groupTitle: item.groupTitle,
            title: item.title,
            readingMarkdown: item.readingMarkdown,
            problemCode: item.problem?.code ?? null,
            mcqCode: item.mcq?.code ?? null,
        },
        module: {
            id: item.module.id,
            title: item.module.title,
            orderIndex: item.module.orderIndex,
        },
        course: {
            id: course.id,
            slug: course.slug,
            title: course.title,
            type: course.type,
        },
        siblings,
    };
}
