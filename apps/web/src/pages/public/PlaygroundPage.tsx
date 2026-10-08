import { useMemo, useRef, useState } from 'react';
import { CodeEditor } from '@/components/editor/CodeEditor';
import { StdinPanel } from '@/components/editor/StdinPanel';
import { OutputPanel } from '@/components/editor/OutputPanel';
import { RunToolbar } from '@/components/editor/RunToolbar';
import { InputReminderDialog } from '@/components/editor/InputReminderDialog';
import { useEditorStore } from '@/store/editorStore';
import { useRunner } from '@/hooks/useRunner';
import { codeReadsInput } from '@/lib/detectInputUsage';
import type { RuntimeLanguage } from '@/runtime/runnerClient';

const SCOPE = 'playground';

const SAMPLES: Record<string, Record<RuntimeLanguage, string>> = {
    'hello-world': {
        PYTHON: `print("Hello, World!")\n`,
        RUBY: `puts "Hello, World!"\n`,
    },
    'read-input': {
        PYTHON: `name = input()\nprint(f"Hello, {name}!")\n`,
        RUBY: `name = gets.chomp\nputs "Hello, #{name}!"\n`,
    },
    loops: {
        PYTHON: `for i in range(1, 6):\n    print(i * i)\n`,
        RUBY: `(1..5).each do |i|\n  puts i * i\nend\n`,
    },
    'infinite-loop': {
        PYTHON: `# This will hit the time limit\nwhile True:\n    pass\n`,
        RUBY: `# This will hit the time limit\nloop do\nend\n`,
    },
};

export default function PlaygroundPage() {
    const language = useEditorStore((s) => s.language);
    const codeByScope = useEditorStore((s) => s.codeByScope);
    const setCode = useEditorStore((s) => s.setCode);
    const stdin = useEditorStore((s) => s.stdin);

    const { runtimeStatus, isRunning, result, error, run } = useRunner();
    const [activeSample, setActiveSample] = useState<string>('hello-world');
    const [showInputReminder, setShowInputReminder] = useState(false);

    const stdinRef = useRef<HTMLTextAreaElement>(null);

    const initialCode = useMemo(() => {
        return codeByScope[SCOPE]?.[language] ?? SAMPLES['hello-world']![language];
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [language]);

    const storedCode = codeByScope[SCOPE]?.[language];
    if (storedCode === undefined) {
        setCode(SCOPE, language, initialCode);
    }

    const code = storedCode ?? initialCode;

    function handleSampleChange(name: string): void {
        const sample = SAMPLES[name];
        if (!sample) return;
        setActiveSample(name);
        setCode(SCOPE, language, sample[language]);
    }

    async function actuallyRun(): Promise<void> {
        await run(language, code, stdin, 5000);
    }

    function handleRunClick(): void {
        // If the code reads input but the stdin box is empty, remind the user
        // before running. Show once per click — not a hard block, so the user
        // can choose "Run anyway".
        const readsInput = codeReadsInput(code, language);
        const stdinIsEmpty = stdin.trim().length === 0;

        if (readsInput && stdinIsEmpty) {
            setShowInputReminder(true);
            return;
        }

        void actuallyRun();
    }

    function handleReset(): void {
        const sample = SAMPLES[activeSample] ?? SAMPLES['hello-world']!;
        setCode(SCOPE, language, sample[language]);
    }

    function focusStdin(): void {
        stdinRef.current?.focus();
        stdinRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    return (
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8 space-y-4">
            <header className="space-y-1">
                <h1 className="text-2xl font-semibold tracking-tight">Playground</h1>
                <p className="text-sm text-muted-foreground">
                    Write Python or Ruby and run it right here in your browser. Nothing leaves your
                    machine to execute.
                </p>
            </header>

            <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-medium text-muted-foreground">Samples:</span>
                {Object.keys(SAMPLES).map((name) => (
                    <button
                        key={name}
                        onClick={() => handleSampleChange(name)}
                        className={`text-xs rounded-full border px-3 py-1 transition-colors ${
                            activeSample === name
                                ? 'border-foreground bg-muted'
                                : 'border-border hover:bg-muted'
                        }`}
                    >
                        {name.replace(/-/g, ' ')}
                    </button>
                ))}
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
                <div className="space-y-3">
                    <RunToolbar
                        isRunning={isRunning}
                        onRun={handleRunClick}
                        onReset={handleReset}
                        runtimeStatus={runtimeStatus}
                    />
                    <CodeEditor
                        language={language}
                        value={code}
                        onChange={(v) => setCode(SCOPE, language, v)}
                        readOnly={isRunning}
                        height="420px"
                    />
                    <StdinPanel ref={stdinRef} disabled={isRunning} />
                </div>

                <div className="space-y-3">
                    <OutputPanel result={result} isRunning={isRunning} language={language} />
                    {error ? (
                        <p className="text-sm text-destructive" role="alert">
                            {error}
                        </p>
                    ) : null}
                </div>
            </div>

            <InputReminderDialog
                open={showInputReminder}
                onClose={() => setShowInputReminder(false)}
                onFocusStdin={focusStdin}
            />
        </div>
    );
}
