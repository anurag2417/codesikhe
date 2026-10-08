import type { Language, Verdict } from '../enums.js';

export type { Language, Verdict };

/** Status of a single test case run. */
export type RunStatus = 'ok' | 'timeout' | 'runtime_error' | 'compile_error';

export interface RunResult {
    status: RunStatus;
    stdout: string;
    stderr: string;
    timeMs: number;
    /** Populated when status === 'runtime_error' or 'compile_error'. */
    errorMessage?: string;
}

export interface JudgeOptions {
    /**
     * If true, compare numbers with tolerance (for problems with floats).
     * Default: false (exact match after normalization).
     */
    numericTolerance?: boolean;
    /** Absolute tolerance used when numericTolerance is true. Default: 1e-6. */
    tolerance?: number;
    /**
     * If true, strip trailing whitespace at the end of the entire output
     * (not per line). Default: true.
     */
    trimTrailingWhitespace?: boolean;
}

export interface CaseResult {
    index: number;
    verdict: Verdict;
    passed: boolean;
    /** Only present when the run did not error out (status !== timeout). */
    stdout?: string;
    stderr?: string;
    timeMs: number;
    /** Human-readable note, e.g. "Output too long" or "Runtime error: ...". */
    note?: string;
}

export interface JudgeResult {
    verdict: Verdict;
    passedCount: number;
    totalCount: number;
    cases: CaseResult[];
    /** Total wall time across all cases. */
    totalTimeMs: number;
}
