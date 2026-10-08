import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useProblems } from '@/api/problems';
import { useDebounce } from '@/hooks/useDebounce';
import { DifficultyBadge } from '@/components/problem/DifficultyBadge';
import type { ProblemSummary } from '@codesikhe/shared';

export default function ProblemBankPage() {
    const [search, setSearch] = useState('');
    const [minD, setMinD] = useState<number | undefined>();
    const [maxD, setMaxD] = useState<number | undefined>();
    const debouncedSearch = useDebounce(search, 300);

    const { data, isLoading, error } = useProblems({
        search: debouncedSearch || undefined,
        minDifficulty: minD,
        maxDifficulty: maxD,
        page: 1,
        pageSize: 50,
    });

    return (
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-12 space-y-6">
            <header className="space-y-2">
                <h1 className="text-3xl font-semibold tracking-tight">Problem Bank</h1>
                <p className="text-sm text-muted-foreground max-w-2xl">
                    Pick a problem, write your solution, and submit. Your code runs entirely in your
                    browser — nothing leaves your machine to execute.
                </p>
            </header>

            {/* Filters */}
            <div className="flex flex-wrap items-center gap-3">
                <Input
                    placeholder="Search by title…"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="max-w-xs"
                />
                <div className="flex items-center gap-2 text-sm">
                    <span className="text-muted-foreground">Difficulty:</span>
                    <Button
                        size="sm"
                        variant={minD === 1 && maxD === 2 ? 'default' : 'outline'}
                        onClick={() => {
                            setMinD(1);
                            setMaxD(2);
                        }}
                    >
                        Easy
                    </Button>
                    <Button
                        size="sm"
                        variant={minD === 3 && maxD === 5 ? 'default' : 'outline'}
                        onClick={() => {
                            setMinD(3);
                            setMaxD(5);
                        }}
                    >
                        Medium
                    </Button>
                    <Button
                        size="sm"
                        variant={minD === 6 && maxD === 10 ? 'default' : 'outline'}
                        onClick={() => {
                            setMinD(6);
                            setMaxD(10);
                        }}
                    >
                        Hard
                    </Button>
                    {minD !== undefined || maxD !== undefined ? (
                        <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                                setMinD(undefined);
                                setMaxD(undefined);
                            }}
                        >
                            Clear
                        </Button>
                    ) : null}
                </div>
            </div>

            {isLoading ? (
                <div className="space-y-2">
                    {[1, 2, 3, 4, 5].map((i) => (
                        <div
                            key={i}
                            className="h-16 rounded-md border border-border bg-muted/20 animate-pulse"
                        />
                    ))}
                </div>
            ) : error ? (
                <p className="text-sm text-destructive">Could not load problems.</p>
            ) : !data || data.problems.length === 0 ? (
                <p className="text-sm text-muted-foreground">No problems match your filters.</p>
            ) : (
                <div className="space-y-2">
                    {data.problems.map((p) => (
                        <ProblemRow key={p.id} problem={p} />
                    ))}
                </div>
            )}
        </div>
    );
}

function ProblemRow({ problem }: { problem: ProblemSummary }) {
    return (
        <Link
            to={`/problems/${problem.code}`}
            className="block rounded-md border border-border hover:border-foreground/30 transition-colors"
        >
            <Card className="border-0 shadow-none">
                <CardHeader className="pb-2">
                    <div className="flex items-center justify-between gap-3">
                        <CardTitle className="text-base flex items-center gap-2">
                            {problem.solved ? (
                                <span className="text-emerald-400" title="Solved">
                                    ✓
                                </span>
                            ) : problem.attempted ? (
                                <span className="text-amber-400" title="Attempted">
                                    •
                                </span>
                            ) : null}
                            <span>{problem.title}</span>
                        </CardTitle>
                        <div className="flex items-center gap-2 shrink-0">
                            <span className="text-xs font-mono text-muted-foreground">
                                {problem.code}
                            </span>
                            <DifficultyBadge rating={problem.difficultyRating} />
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-wrap gap-2 text-xs">
                        {problem.tags.map((t) => (
                            <span
                                key={t}
                                className="rounded-full border border-border px-2 py-0.5 text-muted-foreground"
                            >
                                {t}
                            </span>
                        ))}
                    </div>
                </CardContent>
            </Card>
        </Link>
    );
}
