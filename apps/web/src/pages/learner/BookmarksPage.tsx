import { Link } from 'react-router-dom';
import { buttonVariants } from '@/components/ui/button';
import { useBookmarks } from '@/api/bookmarks';

export default function BookmarksPage() {
    const { data, isLoading, error } = useBookmarks();

    return (
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-12 space-y-6">
            <header className="space-y-1">
                <h1 className="text-3xl font-semibold tracking-tight">Bookmarks</h1>
                <p className="text-sm text-muted-foreground">
                    Problems and quizzes you saved for later.
                </p>
            </header>

            {isLoading ? (
                <div className="space-y-2">
                    {[1, 2].map((i) => (
                        <div
                            key={i}
                            className="h-14 rounded-md border border-border bg-muted/20 animate-pulse"
                        />
                    ))}
                </div>
            ) : error ? (
                <p className="text-sm text-destructive">Could not load bookmarks.</p>
            ) : !data || data.length === 0 ? (
                <div className="rounded-md border border-border p-6 text-center space-y-3">
                    <p className="text-sm text-muted-foreground">No bookmarks yet.</p>
                    <Link to="/problems" className={buttonVariants()}>
                        Browse problems
                    </Link>
                </div>
            ) : (
                <ul className="divide-y divide-border rounded-md border border-border">
                    {data.map((b) => (
                        <li key={b.id} className="flex items-center gap-3 px-4 py-3">
                            <span className="text-xs font-mono text-muted-foreground">
                                {b.problemCode ?? b.mcqCode}
                            </span>
                            <span className="text-sm flex-1">{b.problemTitle ?? 'Quiz'}</span>
                            {b.problemCode ? (
                                <Link
                                    to={`/problems/${b.problemCode}`}
                                    className="text-xs text-muted-foreground hover:text-foreground"
                                >
                                    Open →
                                </Link>
                            ) : null}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
