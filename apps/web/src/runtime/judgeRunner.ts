import {
    buildCaseResult,
    buildJudgeResult,
    type JudgeResult,
    type RunResult,
} from '@codesikhe/shared';
import { runnerClient, type RuntimeLanguage } from './runnerClient';

export interface JudgeTest {
    input: string;
    expectedOutput: string;
}

export interface JudgeRunnerOptions {
    language: RuntimeLanguage;
    code: string;
    tests: JudgeTest[];
    timeLimitMs: number;
    /** Called after each case completes. */
    onProgress?: (completed: number, total: number) => void;
    /** If true, stop after first failure (for "Run" mode). */
    stopOnFirstFailure?: boolean;
}

/**
 * Runs a submission against a list of tests, sequentially.
 *
 * Sequential execution is deliberate: Pyodide and ruby.wasm share CPU
 * within the worker. Running tests in parallel would multiply memory use
 * with no real speedup.
 */
export async function judgeRunner(options: JudgeRunnerOptions): Promise<JudgeResult> {
    const { language, code, tests, timeLimitMs, onProgress, stopOnFirstFailure } = options;

    const startedAt = performance.now();
    const cases = [];

    for (let i = 0; i < tests.length; i++) {
        const test = tests[i]!;

        let run: RunResult;
        try {
            run = await runnerClient.run(language, code, test.input, timeLimitMs);
        } catch (err) {
            run = {
                status: 'runtime_error',
                stdout: '',
                stderr: err instanceof Error ? err.message : String(err),
                timeMs: 0,
                errorMessage: err instanceof Error ? err.message : String(err),
            };
        }

        const caseResult = buildCaseResult(i, run, test.expectedOutput);
        cases.push(caseResult);

        onProgress?.(i + 1, tests.length);

        if (stopOnFirstFailure && !caseResult.passed) {
            break;
        }
    }

    return buildJudgeResult(cases, Math.round(performance.now() - startedAt));
}
