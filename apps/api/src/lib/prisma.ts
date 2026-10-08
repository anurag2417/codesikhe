// Single Prisma client for the entire API. The singleton lives in @codesikhe/db
// so any script or test helper that imports it gets the same instance.
export { prisma, Prisma } from '@codesikhe/db';
export type {
    User,
    Problem,
    Mcq,
    Submission,
    Enrollment,
    Progress,
    XpLog,
    Counter,
    AuditLog,
    SiteSetting,
} from '@codesikhe/db';
