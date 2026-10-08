import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { MarkdownView } from '@/components/markdown/MarkdownView';
import { useAnswerMcq, useMcq } from '@/api/mcqs';
import type { AnswerMcqResponse } from '@codesikhe/shared';

interface Props {
    code: string;
    /** Optional callback fired on first correct answer. */
    onCorrect?: (response: AnswerMcqResponse) => void;
}

export function McqQuestion({ code, onCorrect }: Props) {
    const { data: mcq, isLoading } = useMcq(code);
    const answer = useAnswerMcq();

    const [selected, setSelected] = useState<string[]>([]);
    const [feedback, setFeedback] = useState<AnswerMcqResponse | null>(null);

    if (isLoading || !mcq) {
        return <p className="text-sm text-muted-foreground">Loading question…</p>;
    }

    function toggle(optionId: string): void {
        if (feedback) return;
        if (mcq!.type === 'SINGLE') {
            setSelected([optionId]);
        } else {
            setSelected((prev) =>
                prev.includes(optionId)
                    ? prev.filter((id) => id !== optionId)
                    : [...prev, optionId],
            );
        }
    }

    async function handleSubmit(): Promise<void> {
        if (selected.length === 0) return;
        const result = await answer.mutateAsync({ code, selected: selected });
        setFeedback(result);
        if (result.isCorrect && result.firstCorrect) {
            onCorrect?.(result);
        }
    }

    function handleRetry(): void {
        setSelected([]);
        setFeedback(null);
    }

    const isMulti = mcq.type === 'MULTI';

    return (
        <div className="space-y-6">
            <div className="space-y-3">
                <div className="flex items-center gap-2 text-xs">
                    <span className="rounded border border-border px-1.5 py-0.5 text-muted-foreground">
                        {isMulti ? 'Select all that apply' : 'Single answer'}
                    </span>
                    <span className="text-muted-foreground font-mono">{mcq.code}</span>
                    {mcq.solved ? (
                        <span className="text-emerald-400">Solved ✓</span>
                    ) : mcq.attempted ? (
                        <span className="text-amber-400">Attempted</span>
                    ) : null}
                </div>
                <MarkdownView markdown={mcq.questionMd} />
            </div>

            <ul className="space-y-2">
                {mcq.options.map((opt) => {
                    const isSelected = selected.includes(opt.id);
                    const isCorrect = feedback?.correctOptionIds.includes(opt.id) === true;
                    const isWrongChoice =
                        feedback !== null &&
                        isSelected &&
                        !feedback.correctOptionIds.includes(opt.id);

                    let borderClass = 'border-border hover:border-foreground/40';
                    if (feedback) {
                        if (isCorrect) borderClass = 'border-emerald-500/60 bg-emerald-500/5';
                        else if (isWrongChoice) borderClass = 'border-red-500/60 bg-red-500/5';
                    } else if (isSelected) {
                        borderClass = 'border-foreground';
                    }

                    return (
                        <li key={opt.id}>
                            <button
                                type="button"
                                onClick={() => toggle(opt.id)}
                                disabled={Boolean(feedback)}
                                className={`w-full rounded-md border px-3 py-2 text-left text-sm transition-colors ${borderClass} ${
                                    feedback ? 'cursor-default' : 'cursor-pointer'
                                }`}
                            >
                                <div className="flex items-center gap-3">
                                    <span
                                        className={`inline-flex h-5 w-5 items-center justify-center rounded ${
                                            isMulti ? 'rounded' : 'rounded-full'
                                        } border border-current text-xs ${
                                            isSelected ? 'bg-foreground text-background' : ''
                                        }`}
                                    >
                                        {isSelected ? '●' : ''}
                                    </span>
                                    <span className="flex-1">{opt.text}</span>
                                    {feedback && isCorrect ? (
                                        <span className="text-emerald-400 text-xs">correct</span>
                                    ) : null}
                                    {isWrongChoice ? (
                                        <span className="text-red-400 text-xs">incorrect</span>
                                    ) : null}
                                </div>
                            </button>
                        </li>
                    );
                })}
            </ul>

            {!feedback ? (
                <Button
                    onClick={() => void handleSubmit()}
                    disabled={selected.length === 0 || answer.isPending}
                >
                    {answer.isPending ? 'Checking…' : 'Check answer'}
                </Button>
            ) : (
                <div className="space-y-3">
                    <div
                        className={`rounded-md border p-3 text-sm ${
                            feedback.isCorrect
                                ? 'border-emerald-500/40 bg-emerald-500/10'
                                : 'border-red-500/40 bg-red-500/10'
                        }`}
                    >
                        <p className="font-medium">
                            {feedback.isCorrect ? 'Correct!' : 'Not quite.'}
                        </p>
                        {feedback.xpAwarded > 0 ? (
                            <p className="text-xs text-emerald-400 mt-1">
                                +{feedback.xpAwarded} XP awarded
                            </p>
                        ) : null}
                    </div>

                    {feedback.isCorrect && feedback.explanationMd ? (
                        <div className="rounded-md border border-border p-3">
                            <p className="text-xs font-medium text-muted-foreground mb-2">
                                Why this is correct
                            </p>
                            <MarkdownView markdown={feedback.explanationMd} />
                        </div>
                    ) : null}

                    {!feedback.isCorrect ? (
                        <Button variant="outline" onClick={handleRetry}>
                            Try again
                        </Button>
                    ) : null}
                </div>
            )}
        </div>
    );
}
