import { prisma } from '../../src/index.js';

export async function seedSampleRoadmap(): Promise<{
    roadmapId: string;
    courseIds: [string, string, string];
}> {
    const roadmap = await prisma.roadmap.upsert({
        where: { code: 'R1001' },
        update: {},
        create: {
            code: 'R1001',
            slug: 'python-for-beginners',
            title: 'Python for Beginners',
            description:
                'Start from zero and learn Python by writing real code. Covers variables, control flow, ' +
                'functions, collections, and file I/O. Every concept comes with runnable examples you can ' +
                'edit and execute right in your browser.',
            status: 'PUBLISHED',
            orderIndex: 1,
            hasCertificate: true,
            estimatedWeeks: 6,
        },
    });

    const level1 = await ensureLevel(roadmap.id, 1, {
        title: 'Foundations',
        description: 'Get comfortable with the basics: syntax, variables, and simple input/output.',
        estimatedWeeks: 3,
    });

    const level2 = await ensureLevel(roadmap.id, 2, {
        title: 'Building Blocks',
        description: 'Loops, functions, and collections. Write your first multi-step programs.',
        estimatedWeeks: 3,
    });

    const learnCourse = await prisma.course.upsert({
        where: { code: 'C1001' },
        update: {},
        create: {
            code: 'C1001',
            slug: 'python-foundations-learn',
            title: 'Python Foundations',
            description:
                'Interactive lessons that introduce Python one concept at a time. Read, run, and check ' +
                'your understanding with short quizzes.',
            type: 'LEARN',
            status: 'PUBLISHED',
            orderIndex: 1,
        },
    });

    const practiceCourse = await prisma.course.upsert({
        where: { code: 'C1002' },
        update: {},
        create: {
            code: 'C1002',
            slug: 'python-foundations-practice',
            title: 'Python Practice Pack',
            description:
                'Hand-picked problems that reinforce what you learned in Foundations. Submit your ' +
                'solution and get instant feedback against hidden tests.',
            type: 'PRACTICE',
            status: 'PUBLISHED',
            orderIndex: 2,
        },
    });

    const skillTestCourse = await prisma.course.upsert({
        where: { code: 'C1003' },
        update: {},
        create: {
            code: 'C1003',
            slug: 'python-foundations-skill-test',
            title: 'Python Foundations Skill Test',
            description:
                'A timed assessment covering everything in this roadmap. Pass it to earn your ' +
                'completion certificate.',
            type: 'SKILL_TEST',
            status: 'PUBLISHED',
            orderIndex: 3,
        },
    });

    await prisma.levelCourse.upsert({
        where: { levelId_courseId: { levelId: level1.id, courseId: learnCourse.id } },
        update: {},
        create: { levelId: level1.id, courseId: learnCourse.id, orderIndex: 1 },
    });

    await prisma.levelCourse.upsert({
        where: { levelId_courseId: { levelId: level2.id, courseId: practiceCourse.id } },
        update: {},
        create: { levelId: level2.id, courseId: practiceCourse.id, orderIndex: 1 },
    });

    await prisma.levelCourse.upsert({
        where: { levelId_courseId: { levelId: level2.id, courseId: skillTestCourse.id } },
        update: {},
        create: { levelId: level2.id, courseId: skillTestCourse.id, orderIndex: 2 },
    });

    const courseIds: [string, string, string] = [
        learnCourse.id,
        practiceCourse.id,
        skillTestCourse.id,
    ];

    return { roadmapId: roadmap.id, courseIds };
}

interface LevelMeta {
    title: string;
    description: string;
    estimatedWeeks: number;
}

async function ensureLevel(
    roadmapId: string,
    orderIndex: number,
    meta: LevelMeta,
): Promise<{ id: string }> {
    const existing = await prisma.level.findFirst({
        where: { roadmapId, orderIndex },
        select: { id: true },
    });
    if (existing) return existing;

    return prisma.level.create({
        data: {
            roadmapId,
            orderIndex,
            title: meta.title,
            description: meta.description,
            estimatedWeeks: meta.estimatedWeeks,
        },
        select: { id: true },
    });
}
