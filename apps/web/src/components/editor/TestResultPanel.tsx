import type { JudgeResult } from '@codesikhe/shared';

interface Props {
    result: JudgeResult | null;
    isRunning: boolean;
}

export function TestResultPanel({ result, isRunning }: Props) {
    if (isRunning) {
        return <p className="text-sm text-muted-foreground">Running tests…</p>;
    }
    if (!result) {
        return <p className="text-sm text-muted-foreground">No test run yet.</p>;
    }
    return (
        <div className="space-y-2">
            <div className="flex items-center gap-3 text-sm">
                <span className="font-medium">
                    Passed {result.passedCount}/{result.totalCount}
                </span>
                <span className="text-xs text-muted-foreground">Verdict: {result.verdict}</span>
                <span className="text-xs text-muted-foreground">{result.totalTimeMs} ms</span>
            </div>
            <ul className="space-y-1 text-sm">
                {result.cases.map((c) => (
                    <li key={c.index} className="flex items-center gap-2">
                        <span className={c.passed ? 'text-emerald-500' : 'text-destructive'}>
                            {c.passed ? '✓' : '✗'}
                        </span>
                        <span className="text-muted-foreground">
                            Case {c.index + 1} — {c.verdict}
                            {c.note ? ` — ${c.note}` : ''}
                        </span>
                    </li>
                ))}
            </ul>
        </div>
    );
}
