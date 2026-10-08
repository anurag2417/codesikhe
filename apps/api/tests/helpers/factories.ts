import { prisma } from '@codesikhe/db';
import { randomUUID } from 'node:crypto';
import type { Role } from '@codesikhe/shared';

export interface TestUserOptions {
    role?: Role;
    email?: string;
    displayName?: string;
    isDisabled?: boolean;
    firebaseUid?: string;
}

export async function createTestUser(opts: TestUserOptions = {}) {
    const uid = opts.firebaseUid ?? `uid-${randomUUID()}`;
    const email = opts.email ?? `user-${randomUUID()}@example.test`;
    return prisma.user.create({
        data: {
            firebaseUid: uid,
            email,
            displayName: opts.displayName ?? 'Test User',
            role: opts.role ?? 'STUDENT',
            isDisabled: opts.isDisabled ?? false,
        },
    });
}

export async function createTestProblem() {
    const code = `P${Math.floor(Math.random() * 90000) + 10000}`;
    return prisma.problem.create({
        data: {
            code,
            slug: `test-problem-${randomUUID().slice(0, 8)}`,
            title: 'Test Problem',
            statementMd: 'Print "hi".',
            examples: [],
            difficultyRating: 1,
            tags: [],
            starterCode: { PYTHON: '', RUBY: '' },
            hints: [],
            referenceSolution: { PYTHON: 'print("hi")', RUBY: 'puts "hi"' },
            status: 'PUBLISHED',
        },
    });
}

/**
 * Deletes every row from every table. Order-independent because of ON DELETE
 * CASCADE, but we delete children first anyway for clarity.
 */
export async function resetDb(): Promise<void> {
    await prisma.$transaction([
        prisma.skillTestAnswer.deleteMany(),
        prisma.skillTestAttempt.deleteMany(),
        prisma.skillTestQuestion.deleteMany(),
        prisma.skillTest.deleteMany(),
        prisma.item.deleteMany(),
        prisma.module.deleteMany(),
        prisma.levelCourse.deleteMany(),
        prisma.level.deleteMany(),
        prisma.course.deleteMany(),
        prisma.roadmap.deleteMany(),
        prisma.testCase.deleteMany(),
        prisma.problem.deleteMany(),
        prisma.mcqAttempt.deleteMany(),
        prisma.mcq.deleteMany(),
        prisma.submission.deleteMany(),
        prisma.bookmark.deleteMany(),
        prisma.progress.deleteMany(),
        prisma.enrollment.deleteMany(),
        prisma.roadmapFollow.deleteMany(),
        prisma.xpLog.deleteMany(),
        prisma.certificate.deleteMany(),
        prisma.feedback.deleteMany(),
        prisma.aiUsage.deleteMany(),
        prisma.auditLog.deleteMany(),
        prisma.counter.deleteMany(),
        prisma.siteSetting.deleteMany(),
        prisma.user.deleteMany(),
    ]);
}
