// Keep in sync with Prisma schema (Phase 2) and API zod schemas.
// String values must match exactly what's stored in the database.

export const Role = {
    STUDENT: 'STUDENT',
    EDITOR: 'EDITOR',
    SUPPORT: 'SUPPORT',
    OWNER: 'OWNER',
} as const;
export type Role = (typeof Role)[keyof typeof Role];

export const ContentStatus = {
    DRAFT: 'DRAFT',
    PUBLISHED: 'PUBLISHED',
} as const;
export type ContentStatus = (typeof ContentStatus)[keyof typeof ContentStatus];

export const CourseType = {
    LEARN: 'LEARN',
    PRACTICE: 'PRACTICE',
    SKILL_TEST: 'SKILL_TEST',
} as const;
export type CourseType = (typeof CourseType)[keyof typeof CourseType];

export const ItemType = {
    READING: 'READING',
    MCQ: 'MCQ',
    CODING: 'CODING',
} as const;
export type ItemType = (typeof ItemType)[keyof typeof ItemType];

export const ExecutionMode = {
    STDIN_STDOUT: 'STDIN_STDOUT',
    FUNCTION: 'FUNCTION', // Release 1.1
} as const;
export type ExecutionMode = (typeof ExecutionMode)[keyof typeof ExecutionMode];

export const Language = {
    PYTHON: 'PYTHON',
    RUBY: 'RUBY',
} as const;
export type Language = (typeof Language)[keyof typeof Language];

export const Verdict = {
    AC: 'AC', // accepted
    WA: 'WA', // wrong answer
    TLE: 'TLE', // time limit exceeded
    RE: 'RE', // runtime error
    CE: 'CE', // compile / syntax error
} as const;
export type Verdict = (typeof Verdict)[keyof typeof Verdict];

export const McqType = {
    SINGLE: 'SINGLE',
    MULTI: 'MULTI',
} as const;
export type McqType = (typeof McqType)[keyof typeof McqType];

export const SubmissionSource = {
    PRACTICE: 'PRACTICE',
    COURSE: 'COURSE',
    SKILL_TEST: 'SKILL_TEST',
} as const;
export type SubmissionSource = (typeof SubmissionSource)[keyof typeof SubmissionSource];

export const EnrollmentStatus = {
    ACTIVE: 'ACTIVE',
    COMPLETED: 'COMPLETED',
} as const;
export type EnrollmentStatus = (typeof EnrollmentStatus)[keyof typeof EnrollmentStatus];

export const ProgressStatus = {
    NOT_STARTED: 'NOT_STARTED',
    IN_PROGRESS: 'IN_PROGRESS',
    COMPLETED: 'COMPLETED',
} as const;
export type ProgressStatus = (typeof ProgressStatus)[keyof typeof ProgressStatus];

export const SkillTestAttemptStatus = {
    IN_PROGRESS: 'IN_PROGRESS',
    SUBMITTED: 'SUBMITTED',
    EXPIRED: 'EXPIRED',
} as const;
export type SkillTestAttemptStatus =
    (typeof SkillTestAttemptStatus)[keyof typeof SkillTestAttemptStatus];

export const FeedbackKind = {
    LIKE: 'LIKE',
    DISLIKE: 'DISLIKE',
    REPORT: 'REPORT',
} as const;
export type FeedbackKind = (typeof FeedbackKind)[keyof typeof FeedbackKind];

export const FeedbackStatus = {
    OPEN: 'OPEN',
    RESOLVED: 'RESOLVED',
    DISMISSED: 'DISMISSED',
} as const;
export type FeedbackStatus = (typeof FeedbackStatus)[keyof typeof FeedbackStatus];
