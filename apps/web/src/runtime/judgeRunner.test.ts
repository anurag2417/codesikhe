import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { RunResult } from '@codesikhe/shared';

// Mock the runner client BEFORE importing judgeRunner.
vi.mock('./runnerClient.js', () => {
    const runMock = vi.fn();
    return {
        runnerClient: { run: runMock },
        __runMock: runMock,
    };
});

import { judgeRunner } from './judgeRunner.js';
import * as runnerMod from './runnerClient.js';

// Get the mock through the module boundary.
const runMock = (runnerMod as unknown as { runnerClient: { run: ReturnType<typeof vi.fn> } })
    .runnerClient.run;

function ok(stdout: string): RunResult {
    return { status: 'ok', stdout, stderr: '', timeMs: 5 };
}

function re(msg = 'boom'): RunResult {
    return {
        status: 'runtime_error',
        stdout: '',
        stderr: msg,
        timeMs: 3,
        errorMessage: msg,
    };
}

beforeEach(() => {
    runMock.mockReset();
});

afterEach(() => {
    vi.clearAllMocks();
});

describe('judgeRunner', () => {
    it('returns AC when all tests pass', async () => {
        runMock.mockResolvedValueOnce(ok('1\n')).mockResolvedValueOnce(ok('2\n'));

        const result = await judgeRunner({
            language: 'PYTHON',
            code: 'print(1)',
            tests: [
                { input: '', expectedOutput: '1\n' },
                { input: '', expectedOutput: '2\n' },
            ],
            timeLimitMs: 5000,
        });

        expect(result.verdict).toBe('AC');
        expect(result.passedCount).toBe(2);
        expect(result.totalCount).toBe(2);
        expect(runMock).toHaveBeenCalledTimes(2);
    });

    it('returns WA when some tests fail', async () => {
        runMock.mockResolvedValueOnce(ok('1\n')).mockResolvedValueOnce(ok('99\n'));

        const result = await judgeRunner({
            language: 'PYTHON',
            code: 'x',
            tests: [
                { input: '', expectedOutput: '1\n' },
                { input: '', expectedOutput: '2\n' },
            ],
            timeLimitMs: 5000,
        });

        expect(result.verdict).toBe('WA');
        expect(result.passedCount).toBe(1);
        expect(result.totalCount).toBe(2);
    });

    it('stops on first failure when stopOnFirstFailure is true', async () => {
        runMock.mockResolvedValueOnce(ok('wrong\n'));

        const result = await judgeRunner({
            language: 'PYTHON',
            code: 'x',
            tests: [
                { input: '', expectedOutput: '1\n' },
                { input: '', expectedOutput: '2\n' },
                { input: '', expectedOutput: '3\n' },
            ],
            timeLimitMs: 5000,
            stopOnFirstFailure: true,
        });

        expect(runMock).toHaveBeenCalledTimes(1);
        expect(result.totalCount).toBe(1);
        expect(result.verdict).toBe('WA');
    });

    it('handles a runtime error mid-run', async () => {
        runMock.mockResolvedValueOnce(ok('1\n')).mockResolvedValueOnce(re('ZeroDivisionError'));

        const result = await judgeRunner({
            language: 'PYTHON',
            code: 'x',
            tests: [
                { input: '', expectedOutput: '1\n' },
                { input: '', expectedOutput: '2\n' },
            ],
            timeLimitMs: 5000,
        });

        expect(result.verdict).toBe('RE');
        expect(result.cases[1]?.note).toContain('Runtime error');
    });

    it('calls onProgress after each case', async () => {
        runMock.mockResolvedValue(ok('1\n'));
        const onProgress = vi.fn();

        await judgeRunner({
            language: 'PYTHON',
            code: 'x',
            tests: [
                { input: '', expectedOutput: '1\n' },
                { input: '', expectedOutput: '1\n' },
                { input: '', expectedOutput: '1\n' },
            ],
            timeLimitMs: 5000,
            onProgress,
        });

        expect(onProgress).toHaveBeenCalledTimes(3);
        expect(onProgress).toHaveBeenNthCalledWith(1, 1, 3);
        expect(onProgress).toHaveBeenNthCalledWith(3, 3, 3);
    });

    it('converts a thrown error into an RE case', async () => {
        runMock.mockRejectedValueOnce(new Error('Worker crashed'));

        const result = await judgeRunner({
            language: 'PYTHON',
            code: 'x',
            tests: [{ input: '', expectedOutput: '1\n' }],
            timeLimitMs: 5000,
        });

        expect(result.verdict).toBe('RE');
        expect(result.cases[0]?.stdout).toBe('');
        expect(result.cases[0]?.note).toContain('Runtime error');
    });
});
