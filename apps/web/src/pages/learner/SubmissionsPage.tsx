import { Link } from 'react-router-dom';
import { buttonVariants } from '@/components/ui/button';
import { useSubmissions } from '@/api/submissions';
import { VerdictBadge } from '@/components/problem/VerdictBadge';
import { formatRelative } from '@/lib/format';

export default function SubmissionsPage() {
    const { data, isLoading, error } = useSubmissions();

    return (
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-12 space-y-6">
            <header className="space-y-1">
                <h1 className="text-3xl font-semibold tracking-tight">Submissions</h1>
                <p className="text-sm text-muted-foreground">
                    Your submission history across all problems.
                </p>
            </header>

            {isLoading ? (
                <div className="space-y-2">
                    {[1, 2, 3].map((i) => (
                        <div
                            key={i}
                            className="h-14 rounded-md border border-border bg-muted/20 animate-pulse"
                        />
                    ))}
                </div>
            ) : error ? (
                <p className="text-sm text-destructive">Could not load submissions.</p>
            ) : !data || data.submissions.length === 0 ? (
                <div className="rounded-md border border-border p-6 text-center space-y-3">
                    <p className="text-sm text-muted-foreground">
                        You haven&apos;t submitted any solutions yet.
                    </p>
                    <Link to="/problems" className={buttonVariants()}>
                        Browse problems
                    </Link>
                </div>
            ) : (
                <ul className="divide-y divide-border rounded-md border border-border">
                    {data.submissions.map((s) => (
                        <li key={s.id} className="flex items-center gap-3 px-4 py-3">
                            <VerdictBadge
                                verdict={s.verdict}
                                passed={s.passedCount}
                                total={s.totalCount}
                            />
                            <div className="flex-1 min-w-0">
                                <Link
                                    to={`/problems/${s.problemCode}`}
                                    className="text-sm hover:underline truncate block"
                                >
                                    {s.problemTitle}
                                </Link>
                                <p className="text-xs text-muted-foreground">
                                    {s.problemCode} · {s.language}
                                </p>
                            </div>
                            <span className="text-xs text-muted-foreground shrink-0">
                                {formatRelative(s.createdAt)}
                            </span>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
