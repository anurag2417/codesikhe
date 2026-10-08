import type { Prisma } from '@codesikhe/db';

/**
 * The visibility filter used by every student-facing query.
 *
 * Rule (PLAN.md §3): only PUBLISHED content is visible to students. All
 * public catalog endpoints must apply this filter. Admin endpoints do not.
 *
 * Kept in one place so no query forgets it.
 */
export const PUBLISHED = { status: 'PUBLISHED' } as const satisfies Prisma.RoadmapWhereInput;

export const PUBLISHED_ROADMAP = {
    status: 'PUBLISHED',
} as const satisfies Prisma.RoadmapWhereInput;
export const PUBLISHED_COURSE = { status: 'PUBLISHED' } as const satisfies Prisma.CourseWhereInput;
export const PUBLISHED_PROBLEM = {
    status: 'PUBLISHED',
} as const satisfies Prisma.ProblemWhereInput;
export const PUBLISHED_MCQ = { status: 'PUBLISHED' } as const satisfies Prisma.McqWhereInput;
export const PUBLISHED_SKILL_TEST = {
    status: 'PUBLISHED',
} as const satisfies Prisma.SkillTestWhereInput;
