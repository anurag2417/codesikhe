import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Button, buttonVariants } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { useProblem, useJudgeTests, useSubmitSolution } from '@/api/problems';
import { useSubmissions } from '@/api/submissions';
import { useAuth } from '@/hooks/useAuth';
import { useRunner } from '@/hooks/useRunner';
import { useEditorStore } from '@/store/editorStore';
import { judgeRunner } from '@/runtime/judgeRunner';
import { runnerClient } from '@/runtime/runnerClient';
import { CodeEditor } from '@/components/editor/CodeEditor';
import { LanguageSelect } from '@/components/editor/LanguageSelect';
import { StdinPanel } from '@/components/editor/StdinPanel';
import { OutputPanel } from '@/components/editor/OutputPanel';
import { MarkdownView } from '@/components/markdown/MarkdownView';
import { ExampleBlock } from '@/components/problem/ExampleBlock';
import { HintList } from '@/components/problem/HintList';
import { SolutionView } from '@/components/problem/SolutionView';
import { SubmissionList } from '@/components/problem/SubmissionList';
import { VerdictBadge } from '@/components/problem/VerdictBadge';
import { DifficultyBadge } from '@/components/problem/DifficultyBadge';
import type { JudgeResult } from '@codesikhe/shared';

export default function ProblemPage() {
    const { code } = useParams<{ code: string }>();
    const navigate = useNavigate();
    const { isAuthenticated } = useAuth();

    const language = useEditorStore((s) => s.language);
    const codeByScope = useEditorStore((s) => s.codeByScope);
    const setCode = useEditorStore((s) => s.setCode);
    const stdin = useEditorStore((s) => s.stdin);

    const { data: problem, isLoading: problemLoading } = useProblem(code);
    const { data: submissionsData, isLoading: subsLoading } = useSubmissions(code);
    const judgeTests = useJudgeTests();
    const submitSolution = useSubmitSolution();
    const { runtimeStatus, isRunning, run, result, clearResult } = useRunner();

    const [activeTab, setActiveTab] = useState('statement');
    const [submitState, setSubmitState] = useState<
        | { kind: 'idle' }
        | { kind: 'running' }
        | { kind: 'done'; result: JudgeResult; xpAwarded: number; firstAc: boolean }
        | { kind: 'error'; message: string }
    >({ kind: 'idle' });

    const stdinRef = useRef<HTMLTextAreaElement>(null);
    const scope = `problem-${code}`;

    // Eagerly load the runtime the moment the user opens a problem page so
    // their first click isn't a slow wait. Errors are silent — they'll see a
    // clear message when they click Run.
    useEffect(() => {
        void runnerClient.ensureReady(language).catch(() => {
            // Swallowed; the Run click will surface a real error.
        });
    }, [language]);

    // Initialize editor code from the starter template if no editor state
    // exists yet for this scope + language.
    useEffect(() => {
        if (!problem) return;
        const existing = codeByScope[scope]?.[language];
        if (existing !== undefined) return;
        const starter = problem.starterCode[language] ?? '';
        setCode(scope, language, starter);
    }, [problem, scope, language, codeByScope, setCode]);

    const code_ = codeByScope[scope]?.[language] ?? '';

    async function handleRun(): Promise<void> {
        if (!problem) return;
        clearResult();
        await run(language, code_, stdin, problem.timeLimitMs);
    }

    async function handleSubmit(): Promise<void> {
        if (!problem || !code_) return;
        if (!isAuthenticated) {
            navigate('/login');
            return;
        }

        setSubmitState({ kind: 'running' });

        try {
            const { tests, timeLimitMs } = await judgeTests.mutateAsync(problem.code);
            const judgeResult = await judgeRunner({
                language,
                code: code_,
                tests: tests.map((t) => ({
                    input: t.input,
                    expectedOutput: t.expectedOutput,
                })),
                timeLimitMs,
            });

            const response = await submitSolution.mutateAsync({
                problemCode: problem.code,
                language,
                code: code_,
                passedCount: judgeResult.passedCount,
                totalCount: judgeResult.totalCount,
                perTest: judgeResult.cases.map((c) => ({
                    index: c.index,
                    verdict: c.verdict,
                    passed: c.passed,
                    timeMs: c.timeMs,
                    note: c.note,
                })),
            });

            setSubmitState({
                kind: 'done',
                result: judgeResult,
                xpAwarded: response.xpAwarded,
                firstAc: response.firstAc,
            });
        } catch (err) {
            setSubmitState({
                kind: 'error',
                message: err instanceof Error ? err.message : 'Submission failed',
            });
        }
    }

    if (problemLoading) {
        return (
            <div className="mx-auto max-w-6xl px-4 py-12">
                <div className="h-8 w-64 rounded bg-muted animate-pulse mb-4" />
                <div className="h-64 w-full rounded bg-muted/30 animate-pulse" />
            </div>
        );
    }

    if (!problem) {
        return (
            <div className="mx-auto max-w-xl px-4 py-20 text-center space-y-4">
                <h1 className="text-2xl font-semibold">Problem not found</h1>
                <Link to="/problems" className={buttonVariants()}>
                    Back to Problem Bank
                </Link>
            </div>
        );
    }

    const isSubmitRunning = submitState.kind === 'running';
    const isBusy = isRunning || isSubmitRunning;

    return (
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
            <nav className="text-xs text-muted-foreground mb-4">
                <Link to="/problems" className="hover:text-foreground">
                    Problem Bank
                </Link>
                <span className="mx-2">/</span>
                <span>{problem.code}</span>
            </nav>

            <header className="mb-6 flex items-start justify-between gap-4">
                <div className="space-y-1">
                    <h1 className="text-2xl font-semibold tracking-tight">{problem.title}</h1>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                        <span className="font-mono">{problem.code}</span>
                        <DifficultyBadge rating={problem.difficultyRating} />
                        {problem.solved ? <span className="text-emerald-400">Solved ✓</span> : null}
                    </div>
                </div>
            </header>

            <div className="grid gap-6 lg:grid-cols-2">
                {/* Left: statement / submissions / hints / solution */}
                <div className="space-y-4">
                    <Tabs value={activeTab} onValueChange={setActiveTab}>
                        <TabsList>
                            <TabsTrigger value="statement">Statement</TabsTrigger>
                            <TabsTrigger value="submissions">Submissions</TabsTrigger>
                            <TabsTrigger value="hints">Hints</TabsTrigger>
                            <TabsTrigger value="solution">Solution</TabsTrigger>
                        </TabsList>

                        <TabsContent value="statement" className="space-y-6 mt-4">
                            <MarkdownView markdown={problem.statementMd} />

                            {problem.examples.length > 0 ? (
                                <div className="space-y-3">
                                    <h2 className="text-sm font-medium">Examples</h2>
                                    {problem.examples.map((ex, i) => (
                                        <ExampleBlock key={i} example={ex} index={i} />
                                    ))}
                                </div>
                            ) : null}

                            <div className="text-xs text-muted-foreground space-y-1">
                                <p>Time limit: {problem.timeLimitMs} ms</p>
                                <p>Languages: {problem.supportedLanguages.join(', ')}</p>
                            </div>
                        </TabsContent>

                        <TabsContent value="submissions" className="mt-4">
                            <SubmissionList
                                submissions={submissionsData?.submissions ?? []}
                                isLoading={subsLoading}
                            />
                        </TabsContent>

                        <TabsContent value="hints" className="mt-4">
                            <HintList hints={problem.hints} />
                        </TabsContent>

                        <TabsContent value="solution" className="mt-4">
                            <SolutionView
                                solutionMd={problem.solutionMd}
                                solutionUnlocked={problem.solutionUnlocked}
                                isAuthenticated={isAuthenticated}
                            />
                        </TabsContent>
                    </Tabs>
                </div>

                {/* Right: editor + run + submit */}
                <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                        <LanguageSelect disabled={isBusy} />

                        <div className="flex items-center gap-2">
                            {runtimeStatus === 'loading' ? (
                                <span className="text-xs text-muted-foreground">
                                    Loading runtime…
                                </span>
                            ) : runtimeStatus === 'error' ? (
                                <span className="text-xs text-destructive">Runtime failed</span>
                            ) : null}

                            <Button
                                size="sm"
                                variant="outline"
                                onClick={() => void handleRun()}
                                disabled={isBusy}
                            >
                                {isRunning ? 'Running…' : 'Run'}
                            </Button>
                            <Button
                                size="sm"
                                onClick={() => void handleSubmit()}
                                disabled={isBusy || !code_}
                            >
                                {isSubmitRunning ? 'Submitting…' : 'Submit'}
                            </Button>
                        </div>
                    </div>

                    <CodeEditor
                        language={language}
                        value={code_}
                        onChange={(v) => setCode(scope, language, v)}
                        readOnly={isBusy}
                        height="360px"
                    />

                    <StdinPanel ref={stdinRef} disabled={isRunning} />

                    {/* Run output */}
                    {result || isRunning ? (
                        <OutputPanel result={result} isRunning={isRunning} language={language} />
                    ) : null}

                    {/* Submit result */}
                    {submitState.kind === 'done' ? (
                        <div className="rounded-md border border-border p-3 space-y-2">
                            <div className="flex items-center justify-between gap-2">
                                <VerdictBadge
                                    verdict={submitState.result.verdict}
                                    passed={submitState.result.passedCount}
                                    total={submitState.result.totalCount}
                                />
                                <span className="text-xs text-muted-foreground">
                                    {submitState.result.totalTimeMs} ms
                                </span>
                            </div>
                            {submitState.xpAwarded > 0 ? (
                                <p className="text-xs text-emerald-400">
                                    +{submitState.xpAwarded} XP awarded!
                                </p>
                            ) : null}
                        </div>
                    ) : submitState.kind === 'error' ? (
                        <div className="rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
                            {submitState.message}
                        </div>
                    ) : null}
                </div>
            </div>
        </div>
    );
}

