import { prisma } from '../../lib/prisma.js';
import { NotFoundError } from '../../lib/errors.js';
import { PUBLISHED_ROADMAP, PUBLISHED_COURSE } from '../../lib/visibility.js';
import type {
    RoadmapSummary,
    RoadmapDetail,
    CourseDetail,
    CourseSummary,
    LevelWithCourses,
    ModuleWithItems,
    ItemSummary,
} from '@codesikhe/shared';

/**
 * Count courses reachable from a roadmap through its levels.
 * Uses `_count` on nested relations — Prisma handles the join.
 */
export async function listPublishedRoadmaps(): Promise<RoadmapSummary[]> {
    const roadmaps = await prisma.roadmap.findMany({
        where: PUBLISHED_ROADMAP,
        orderBy: { orderIndex: 'asc' },
        select: {
            id: true,
            code: true,
            slug: true,
            title: true,
            description: true,
            hasCertificate: true,
            estimatedWeeks: true,
            levels: {
                select: {
                    _count: { select: { levelCourses: true } },
                },
            },
        },
    });

    return roadmaps.map((r) => {
        const courseCount = r.levels.reduce((sum, l) => sum + l._count.levelCourses, 0);
        return {
            id: r.id,
            code: r.code,
            slug: r.slug,
            title: r.title,
            description: r.description,
            hasCertificate: r.hasCertificate,
            estimatedWeeks: r.estimatedWeeks,
            levelCount: r.levels.length,
            courseCount,
        };
    });
}

/**
 * Full roadmap with levels and courses. Only PUBLISHED content.
 */
export async function getRoadmapBySlug(slug: string): Promise<RoadmapDetail> {
    const roadmap = await prisma.roadmap.findFirst({
        where: { slug, ...PUBLISHED_ROADMAP },
        include: {
            levels: {
                orderBy: { orderIndex: 'asc' },
                include: {
                    levelCourses: {
                        orderBy: { orderIndex: 'asc' },
                        include: {
                            course: {
                                include: {
                                    _count: {
                                        select: {
                                            modules: true,
                                        },
                                    },
                                    modules: {
                                        select: {
                                            _count: { select: { items: true } },
                                        },
                                    },
                                },
                            },
                        },
                    },
                },
            },
        },
    });

    if (!roadmap) {
        throw new NotFoundError('Roadmap not found');
    }

    const levels: LevelWithCourses[] = roadmap.levels.map((level) => {
        const courses: CourseSummary[] = level.levelCourses
            .filter((lc) => lc.course.status === 'PUBLISHED')
            .map((lc) => ({
                id: lc.course.id,
                code: lc.course.code,
                slug: lc.course.slug,
                title: lc.course.title,
                description: lc.course.description,
                type: lc.course.type,
                moduleCount: lc.course._count.modules,
                itemCount: lc.course.modules.reduce((sum, m) => sum + m._count.items, 0),
            }));

        return {
            id: level.id,
            title: level.title,
            description: level.description,
            orderIndex: level.orderIndex,
            estimatedWeeks: level.estimatedWeeks,
            courses,
        };
    });

    const allCourses = levels.flatMap((l) => l.courses);

    return {
        id: roadmap.id,
        code: roadmap.code,
        slug: roadmap.slug,
        title: roadmap.title,
        description: roadmap.description,
        hasCertificate: roadmap.hasCertificate,
        estimatedWeeks: roadmap.estimatedWeeks,
        levelCount: levels.length,
        courseCount: allCourses.length,
        levels,
    };
}

/**
 * Full course with modules and item summaries. Only PUBLISHED items.
 *
 * Important: we return item `title` and identifier fields only. We do NOT
 * return problem statements, MCQ questions, or expected outputs — those
 * come from their own endpoints.
 */
export async function getCourseBySlug(slug: string): Promise<CourseDetail> {
    const course = await prisma.course.findFirst({
        where: { slug, ...PUBLISHED_COURSE },
        include: {
            modules: {
                orderBy: { orderIndex: 'asc' },
                include: {
                    items: {
                        orderBy: { orderIndex: 'asc' },
                        include: {
                            problem: {
                                select: {
                                    code: true,
                                    status: true,
                                },
                            },
                            mcq: {
                                select: {
                                    code: true,
                                    status: true,
                                },
                            },
                        },
                    },
                },
            },
        },
    });

    if (!course) {
        throw new NotFoundError('Course not found');
    }

    const modules: ModuleWithItems[] = course.modules.map((mod) => {
        const items: ItemSummary[] = mod.items
            .filter((item) => {
                // Filter out items whose linked problem/mcq is not PUBLISHED.
                // A READING item has no link; always visible.
                if (item.type === 'CODING' && item.problem?.status !== 'PUBLISHED') return false;
                if (item.type === 'MCQ' && item.mcq?.status !== 'PUBLISHED') return false;
                return true;
            })
            .map((item) => ({
                id: item.id,
                type: item.type,
                orderIndex: item.orderIndex,
                groupTitle: item.groupTitle,
                title: item.title,
                problemCode: item.problem?.code ?? null,
                mcqCode: item.mcq?.code ?? null,
            }));

        return {
            id: mod.id,
            title: mod.title,
            description: mod.description,
            orderIndex: mod.orderIndex,
            items,
        };
    });

    const itemCount = modules.reduce((sum, m) => sum + m.items.length, 0);

    return {
        id: course.id,
        code: course.code,
        slug: course.slug,
        title: course.title,
        description: course.description,
        type: course.type,
        moduleCount: modules.length,
        itemCount,
        modules,
    };
}
