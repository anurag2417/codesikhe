import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { CodeEditor } from './CodeEditor';
import { LanguageSelect } from './LanguageSelect';
import { OutputPanel } from './OutputPanel';
import { useEditorStore } from '@/store/editorStore';
import { useRunner } from '@/hooks/useRunner';
import { runnerClient } from '@/runtime/runnerClient';
import { useProblem } from '@/api/problems';
import type { Language } from '@codesikhe/shared';

interface Props {
    problemCode: string;
    scope: string;
}

export function InlineCodeEditor({ problemCode, scope }: Props) {
    const language = useEditorStore((s) => s.language);
    const codeByScope = useEditorStore((s) => s.codeByScope);
    const setCode = useEditorStore((s) => s.setCode);
    const stdin = useEditorStore((s) => s.stdin);

    const { data: problem } = useProblem(problemCode);
    const { runtimeStatus, isRunning, result, run } = useRunner();
    const stdinRef = useRef<HTMLTextAreaElement>(null);
    const [showStdin, setShowStdin] = useState(false);

    useEffect(() => {
        void runnerClient.ensureReady(language).catch(() => {});
    }, [language]);

    useEffect(() => {
        if (!problem) return;
        const existing = codeByScope[scope]?.[language];
        if (existing !== undefined) return;
        setCode(scope, language, problem.starterCode[language] ?? '');
    }, [problem, scope, language, codeByScope, setCode]);

    const code = codeByScope[scope]?.[language] ?? '';

    async function handleRun(): Promise<void> {
        if (!problem) return;
        await run(language, code, stdin, problem.timeLimitMs);
    }

    if (!problem) {
        return <p className="text-sm text-muted-foreground">Loading problem…</p>;
    }

    return (
        <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
                <LanguageSelect disabled={isRunning} />
                <div className="flex items-center gap-2">
                    {runtimeStatus === 'loading' ? (
                        <span className="text-xs text-muted-foreground">Loading…</span>
                    ) : null}
                    <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setShowStdin((v) => !v)}
                        disabled={isRunning}
                    >
                        {showStdin ? 'Hide input' : 'Input'}
                    </Button>
                    <Button
                        size="sm"
                        variant="outline"
                        onClick={() => void handleRun()}
                        disabled={isRunning}
                    >
                        {isRunning ? 'Running…' : 'Run'}
                    </Button>
                </div>
            </div>

            <CodeEditor
                language={language as Language}
                value={code}
                onChange={(v) => setCode(scope, language, v)}
                readOnly={isRunning}
                height="280px"
            />

            {showStdin ? (
                <textarea
                    ref={stdinRef}
                    value={stdin}
                    onChange={(e) => useEditorStore.getState().setStdin(e.target.value)}
                    disabled={isRunning}
                    spellCheck={false}
                    rows={3}
                    placeholder="Standard input (one value per line)"
                    className="w-full rounded-md border border-input bg-transparent px-3 py-2 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50 resize-y"
                />
            ) : null}

            {result || isRunning ? (
                <OutputPanel result={result} isRunning={isRunning} language={language} />
            ) : null}
        </div>
    );
}
