import type { RunResult } from '@codesikhe/shared';
import { friendlyRuntimeError } from '@/lib/errorMessages';
import type { RuntimeLanguage } from '@/runtime/runnerClient';

interface Props {
    result: RunResult | null;
    isRunning: boolean;
    language: RuntimeLanguage;
}

export function OutputPanel({ result, isRunning, language }: Props) {
    return (
        <div className="space-y-1">
            <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">Output</span>
                {result ? (
                    <span className="text-xs text-muted-foreground">{result.timeMs} ms</span>
                ) : null}
            </div>
            <div className="rounded-md border border-border bg-muted/30 p-3 min-h-[120px] max-h-[420px] overflow-auto">
                {isRunning ? (
                    <p className="text-sm text-muted-foreground">Running…</p>
                ) : !result ? (
                    <p className="text-sm text-muted-foreground">Click Run to execute your code.</p>
                ) : (
                    <OutputBody result={result} language={language} />
                )}
            </div>
        </div>
    );
}

function OutputBody({ result, language }: { result: RunResult; language: RuntimeLanguage }) {
    const friendly = friendlyRuntimeError(result.stderr, language);
    const hasStdout = result.stdout.length > 0;
    const hasStderr = result.stderr.length > 0;
    const isError = result.status !== 'ok' && hasStderr;

    return (
        <div className="space-y-3 text-sm">
            {/* Friendly error banner — shown first so the user sees it immediately */}
            {isError && friendly ? (
                <div className="rounded-md border border-amber-500/40 bg-amber-500/10 p-3 space-y-1">
                    <p className="font-medium text-amber-200">{friendly.title}</p>
                    {friendly.hint ? (
                        <p className="text-xs text-amber-200/80">{friendly.hint}</p>
                    ) : null}
                </div>
            ) : null}

            {/* Friendly error for unrecognized errors — still better than raw */}
            {isError && !friendly ? (
                <div className="rounded-md border border-destructive/40 bg-destructive/10 p-3 space-y-1">
                    <p className="font-medium text-destructive">
                        Your program stopped with an error.
                    </p>
                    <p className="text-xs text-destructive/80">
                        See the details below for the exact problem.
                    </p>
                </div>
            ) : null}

            {/* Program output */}
            {hasStdout ? (
                <div className="space-y-1">
                    <p className="text-xs font-medium text-muted-foreground">Program output</p>
                    <pre className="whitespace-pre-wrap break-words font-mono">{result.stdout}</pre>
                </div>
            ) : null}

            {/* Error details — collapsed by default if we showed a friendly banner */}
            {hasStderr ? (
                <div className="space-y-1">
                    <p className="text-xs font-medium text-muted-foreground">
                        {friendly ? 'Technical details' : 'Error'}
                    </p>
                    {friendly ? (
                        <details className="group">
                            <summary className="text-xs text-muted-foreground cursor-pointer hover:text-foreground select-none">
                                Show error details
                            </summary>
                            <pre className="mt-2 whitespace-pre-wrap break-words font-mono text-xs text-destructive/90 max-h-48 overflow-auto">
                                {result.stderr}
                            </pre>
                        </details>
                    ) : (
                        <pre className="whitespace-pre-wrap break-words font-mono text-destructive/90">
                            {result.stderr}
                        </pre>
                    )}
                </div>
            ) : null}

            {/* Empty output */}
            {!hasStdout && !hasStderr ? (
                <p className="text-muted-foreground">
                    Your program ran successfully but produced no output.
                </p>
            ) : null}
        </div>
    );
}
