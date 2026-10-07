export const APP_NAME = 'CodeSikhe';
export const APP_DESCRIPTION = 'Learn Python and Ruby in the browser.';

export const CODE_PREFIXES = {
    ROADMAP: 'R',
    COURSE: 'C',
    PROBLEM: 'P',
    MCQ: 'Q',
    SKILL_TEST: 'T',
} as const;

export const CODE_LENGTHS = {
    ROADMAP: 4,
    COURSE: 4,
    PROBLEM: 5,
    MCQ: 5,
    SKILL_TEST: 4,
} as const;

export const CERTIFICATE_VERIFY_PREFIX = 'CS';

export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 100;

export const MAX_CODE_BYTES = 64 * 1024; // 64 KB per submission
export const MAX_OUTPUT_BYTES = 1024 * 1024; // 1 MB output cap
export const DEFAULT_TIME_LIMIT_MS = 5000;

export const XP_REWARDS = {
    FIRST_AC_BASE: 10,
    READING_COMPLETE: 5,
    MCQ_FIRST_CORRECT: 5,
    SKILL_TEST_PASS: 100,
} as const;
