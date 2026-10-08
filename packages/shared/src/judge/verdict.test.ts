import { describe, expect, it } from 'vitest';
import { aggregateVerdict, buildCaseResult, buildJudgeResult, computeVerdict } from './verdict.js';
import type { CaseResult, RunResult } from './types.js';

function runOk(stdout: string, timeMs = 10): RunResult {
    return { status: 'ok', stdout, stderr: '', timeMs };
}

describe('computeVerdict', () => {
    it('returns AC on matching output', () => {
        expect(computeVerdict(runOk('hello\n'), 'hello\n')).toBe('AC');
    });

    it('returns WA on mismatched output', () => {
        expect(computeVerdict(runOk('world\n'), 'hello\n')).toBe('WA');
    });

    it('returns RE on runtime error', () => {
        const run: RunResult = {
            status: 'runtime_error',
            stdout: '',
            stderr: 'ZeroDivisionError',
            timeMs: 5,
            errorMessage: 'ZeroDivisionError',
        };
        expect(computeVerdict(run, 'anything')).toBe('RE');
    });

    it('returns CE on compile error', () => {
        const run: RunResult = {
            status: 'compile_error',
            stdout: '',
            stderr: 'SyntaxError',
            timeMs: 2,
            errorMessage: 'SyntaxError',
        };
        expect(computeVerdict(run, 'anything')).toBe('CE');
    });

    it('returns TLE on timeout', () => {
        const run: RunResult = { status: 'timeout', stdout: '', stderr: '', timeMs: 5000 };
        expect(computeVerdict(run, 'anything')).toBe('TLE');
    });
});

describe('aggregateVerdict', () => {
    it('returns AC on empty cases', () => {
        expect(aggregateVerdict([])).toBe('AC');
    });

    it('returns AC when all pass', () => {
        const cases: CaseResult[] = [
            { index: 0, verdict: 'AC', passed: true, timeMs: 5 },
            { index: 1, verdict: 'AC', passed: true, timeMs: 5 },
        ];
        expect(aggregateVerdict(cases)).toBe('AC');
    });

    it('returns WA when some fail', () => {
        const cases: CaseResult[] = [
            { index: 0, verdict: 'AC', passed: true, timeMs: 5 },
            { index: 1, verdict: 'WA', passed: false, timeMs: 5 },
        ];
        expect(aggregateVerdict(cases)).toBe('WA');
    });

    it('prioritizes CE over everything', () => {
        const cases: CaseResult[] = [
            { index: 0, verdict: 'AC', passed: true, timeMs: 5 },
            { index: 1, verdict: 'TLE', passed: false, timeMs: 5000 },
            { index: 2, verdict: 'CE', passed: false, timeMs: 2 },
        ];
        expect(aggregateVerdict(cases)).toBe('CE');
    });

    it('prioritizes RE over TLE and WA', () => {
        const cases: CaseResult[] = [
            { index: 0, verdict: 'WA', passed: false, timeMs: 5 },
            { index: 1, verdict: 'TLE', passed: false, timeMs: 5000 },
            { index: 2, verdict: 'RE', passed: false, timeMs: 5 },
        ];
        expect(aggregateVerdict(cases)).toBe('RE');
    });
});

describe('buildCaseResult', () => {
    it('fills note on timeout', () => {
        const run: RunResult = { status: 'timeout', stdout: '', stderr: '', timeMs: 5000 };
        const c = buildCaseResult(0, run, 'x');
        expect(c.verdict).toBe('TLE');
        expect(c.note).toBe('Time limit exceeded');
        expect(c.stdout).toBeUndefined();
    });

    it('includes stdout on success', () => {
        const c = buildCaseResult(0, runOk('hi'), 'hi');
        expect(c.verdict).toBe('AC');
        expect(c.stdout).toBe('hi');
    });
});

describe('buildJudgeResult', () => {
    it('counts passed cases', () => {
        const cases: CaseResult[] = [
            { index: 0, verdict: 'AC', passed: true, timeMs: 5 },
            { index: 1, verdict: 'WA', passed: false, timeMs: 5 },
            { index: 2, verdict: 'AC', passed: true, timeMs: 5 },
        ];
        const r = buildJudgeResult(cases, 15);
        expect(r.verdict).toBe('WA');
        expect(r.passedCount).toBe(2);
        expect(r.totalCount).toBe(3);
        expect(r.totalTimeMs).toBe(15);
    });
});
