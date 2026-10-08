import { z } from 'zod';

// --- Enums as zod schemas (mirror the Prisma enums) ---

export const ContentStatusSchema = z.enum(['DRAFT', 'PUBLISHED']);
export const CourseTypeSchema = z.enum(['LEARN', 'PRACTICE', 'SKILL_TEST']);
export const ItemTypeSchema = z.enum(['READING', 'MCQ', 'CODING']);
export const ExecutionModeSchema = z.enum(['STDIN_STDOUT', 'FUNCTION']);
export const DifficultyRatingSchema = z.number().int().min(1).max(10);

// --- Response shapes ---

/**
 * A roadmap summary — used in list views.
 */
export const RoadmapSummarySchema = z.object({
    id: z.string().uuid(),
    code: z.string(),
    slug: z.string(),
    title: z.string(),
    description: z.string(),
    hasCertificate: z.boolean(),
    estimatedWeeks: z.number().int().nullable(),
    levelCount: z.number().int().nonnegative(),
    courseCount: z.number().int().nonnegative(),
});

export type RoadmapSummary = z.infer<typeof RoadmapSummarySchema>;

/**
 * A course summary — used inside roadmap detail and course lists.
 */
export const CourseSummarySchema = z.object({
    id: z.string().uuid(),
    code: z.string(),
    slug: z.string(),
    title: z.string(),
    description: z.string(),
    type: CourseTypeSchema,
    moduleCount: z.number().int().nonnegative(),
    itemCount: z.number().int().nonnegative(),
});

export type CourseSummary = z.infer<typeof CourseSummarySchema>;

/**
 * A level inside a roadmap detail.
 */
export const LevelWithCoursesSchema = z.object({
    id: z.string().uuid(),
    title: z.string(),
    description: z.string().nullable(),
    orderIndex: z.number().int(),
    estimatedWeeks: z.number().int().nullable(),
    courses: z.array(CourseSummarySchema),
});

export type LevelWithCourses = z.infer<typeof LevelWithCoursesSchema>;

/**
 * Roadmap detail view: the roadmap plus its levels and courses.
 */
export const RoadmapDetailSchema = RoadmapSummarySchema.extend({
    levels: z.array(LevelWithCoursesSchema),
});

export type RoadmapDetail = z.infer<typeof RoadmapDetailSchema>;

/**
 * A single item summary — used inside course detail.
 * We deliberately do NOT include problem/mcq content here; only counts.
 */
export const ItemSummarySchema = z.object({
    id: z.string().uuid(),
    type: ItemTypeSchema,
    orderIndex: z.number().int(),
    groupTitle: z.string().nullable(),
    title: z.string(),
    problemCode: z.string().nullable(),
    mcqCode: z.string().nullable(),
});

export type ItemSummary = z.infer<typeof ItemSummarySchema>;

/**
 * A module inside a course detail, with item summaries.
 */
export const ModuleWithItemsSchema = z.object({
    id: z.string().uuid(),
    title: z.string(),
    description: z.string().nullable(),
    orderIndex: z.number().int(),
    items: z.array(ItemSummarySchema),
});

export type ModuleWithItems = z.infer<typeof ModuleWithItemsSchema>;

/**
 * Course detail view.
 */
export const CourseDetailSchema = CourseSummarySchema.extend({
    modules: z.array(ModuleWithItemsSchema),
});

export type CourseDetail = z.infer<typeof CourseDetailSchema>;

// --- Enrollments ---

export const EnrollmentStatusSchema = z.enum(['ACTIVE', 'COMPLETED']);

export const EnrollmentSummarySchema = z.object({
    id: z.string().uuid(),
    courseId: z.string().uuid(),
    courseSlug: z.string(),
    courseTitle: z.string(),
    courseType: CourseTypeSchema,
    status: EnrollmentStatusSchema,
    enrolledAt: z.string(),
    completedAt: z.string().nullable(),
    /** Completed items / total items. */
    completedCount: z.number().int().nonnegative(),
    totalCount: z.number().int().nonnegative(),
});

export type EnrollmentSummary = z.infer<typeof EnrollmentSummarySchema>;

export const EnrollBodySchema = z.object({
    courseId: z.string().uuid(),
});

export type EnrollBody = z.infer<typeof EnrollBodySchema>;

// --- Progress ---

export const ProgressStatusSchema = z.enum(['NOT_STARTED', 'IN_PROGRESS', 'COMPLETED']);

export const ItemProgressSchema = z.object({
    itemId: z.string().uuid(),
    status: ProgressStatusSchema,
    attempts: z.number().int().nonnegative(),
    completedAt: z.string().nullable(),
});

export type ItemProgress = z.infer<typeof ItemProgressSchema>;

export const CourseProgressSchema = z.object({
    courseId: z.string().uuid(),
    totalItems: z.number().int().nonnegative(),
    completedItems: z.number().int().nonnegative(),
    items: z.array(ItemProgressSchema),
});

export type CourseProgress = z.infer<typeof CourseProgressSchema>;
