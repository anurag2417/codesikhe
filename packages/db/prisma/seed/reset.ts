import { prisma } from '../../src/index.js';

/**
 * Development-only: wipes all content tables before re-seeding.
 * Does NOT touch User, Enrollment, Submission, or any learner data.
 * Refuses to run outside development.
 */
export async function resetContent(): Promise<void> {
    if (process.env.NODE_ENV !== 'development') {
        throw new Error('resetContent() only runs in development');
    }

    // Order matters: children before parents (FK constraints).
    await prisma.skillTestAnswer.deleteMany();
    await prisma.skillTestAttempt.deleteMany();
    await prisma.skillTestQuestion.deleteMany();
    await prisma.skillTest.deleteMany();

    await prisma.item.deleteMany();
    await prisma.module.deleteMany();
    await prisma.levelCourse.deleteMany();
    await prisma.level.deleteMany();
    await prisma.course.deleteMany();
    await prisma.roadmap.deleteMany();

    await prisma.testCase.deleteMany();
    await prisma.problem.deleteMany();
    await prisma.mcq.deleteMany();

    await prisma.counter.deleteMany();

    console.info('[seed] Content reset complete.');
}
