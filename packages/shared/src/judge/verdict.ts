import type { JudgeResult, CaseResult, RunResult, Verdict } from './types.js';
import { compareOutput, type CompareOptions } from './compare.js';

/**
 * Compute the verdict for a single test case given a run result and the
 * expected output.
 */
export function computeVerdict(
    run: RunResult,
    expectedOutput: string,
    options: CompareOptions = {},
): Verdict {
    switch (run.status) {
        case 'compile_error':
            return 'CE';
        case 'runtime_error':
            return 'RE';
        case 'timeout':
            return 'TLE';
        case 'ok': {
            const match = compareOutput(expectedOutput, run.stdout, options);
            return match ? 'AC' : 'WA';
        }
    }
}

/**
 * Compute the overall verdict from a list of per-case results.
 *
 * Priority for the top-line verdict:
 *   CE > RE > TLE > WA > AC
 * (Any CE in the run means CE. Otherwise any RE. Otherwise any TLE. Etc.)
 */
export function aggregateVerdict(cases: CaseResult[]): Verdict {
    if (cases.length === 0) return 'AC';
    if (cases.some((c) => c.verdict === 'CE')) return 'CE';
    if (cases.some((c) => c.verdict === 'RE')) return 'RE';
    if (cases.some((c) => c.verdict === 'TLE')) return 'TLE';
    if (cases.some((c) => c.verdict === 'WA')) return 'WA';
    return 'AC';
}

/**
 * Build a CaseResult from a run + expected output.
 */
export function buildCaseResult(
    index: number,
    run: RunResult,
    expectedOutput: string,
    options: CompareOptions = {},
): CaseResult {
    const verdict = computeVerdict(run, expectedOutput, options);
    const passed = verdict === 'AC';

    const result: CaseResult = {
        index,
        verdict,
        passed,
        timeMs: run.timeMs,
    };

    if (run.status !== 'timeout') {
        result.stdout = run.stdout;
        result.stderr = run.stderr;
    }

    if (run.status === 'runtime_error' && run.errorMessage) {
        result.note = `Runtime error: ${run.errorMessage}`;
    } else if (run.status === 'compile_error' && run.errorMessage) {
        result.note = `Compile error: ${run.errorMessage}`;
    } else if (run.status === 'timeout') {
        result.note = 'Time limit exceeded';
    }

    return result;
}

/**
 * Build the final JudgeResult from all cases.
 */
export function buildJudgeResult(cases: CaseResult[], totalTimeMs: number): JudgeResult {
    return {
        verdict: aggregateVerdict(cases),
        passedCount: cases.filter((c) => c.passed).length,
        totalCount: cases.length,
        cases,
        totalTimeMs,
    };
}
