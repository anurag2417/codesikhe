import { Link } from 'react-router-dom';
import { buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/hooks/useAuth';
import { useMyEnrollments } from '@/api/enrollments';

export default function DashboardPage() {
    const { user } = useAuth();
    const { data: enrollments, isLoading } = useMyEnrollments();

    const inProgress = enrollments?.filter((e) => e.completedCount < e.totalCount) ?? [];
    const mostRecent = inProgress[0];

    return (
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-12 space-y-8">
            <header className="space-y-1">
                <h1 className="text-3xl font-semibold tracking-tight">
                    Hello, {user?.displayName ?? 'learner'}
                </h1>
                <p className="text-sm text-muted-foreground">Here&apos;s where you stand today.</p>
            </header>

            {/* Stats row */}
            <div className="grid gap-4 sm:grid-cols-3">
                <StatCard label="XP" value={user?.xpTotal ?? 0} />
                <StatCard label="Current streak" value={`${user?.currentStreak ?? 0} days`} />
                <StatCard label="Longest streak" value={`${user?.longestStreak ?? 0} days`} />
            </div>

            {/* Continue learning */}
            <Card>
                <CardHeader>
                    <CardTitle>Continue learning</CardTitle>
                    <CardDescription>
                        Jump back into the course you were working on.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {isLoading ? (
                        <div className="h-16 w-full rounded bg-muted/40 animate-pulse" />
                    ) : mostRecent ? (
                        <div className="space-y-3">
                            <div className="flex items-baseline justify-between gap-3">
                                <p className="font-medium">{mostRecent.courseTitle}</p>
                                <span className="text-xs text-muted-foreground">
                                    {mostRecent.completedCount}/{mostRecent.totalCount}
                                </span>
                            </div>
                            <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
                                <div
                                    className="h-full bg-primary"
                                    style={{
                                        width: `${
                                            mostRecent.totalCount > 0
                                                ? (mostRecent.completedCount /
                                                      mostRecent.totalCount) *
                                                  100
                                                : 0
                                        }%`,
                                    }}
                                />
                            </div>
                            <Link
                                to={`/courses/${mostRecent.courseSlug}`}
                                className={buttonVariants({ size: 'sm' })}
                            >
                                Continue
                            </Link>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            <p className="text-sm text-muted-foreground">
                                You haven&apos;t started a course yet.
                            </p>
                            <Link to="/roadmaps" className={buttonVariants({ size: 'sm' })}>
                                Browse roadmaps
                            </Link>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* All in-progress */}
            {inProgress.length > 1 ? (
                <section className="space-y-3">
                    <h2 className="text-lg font-semibold tracking-tight">In progress</h2>
                    <ul className="divide-y divide-border rounded-md border border-border">
                        {inProgress.slice(1).map((e) => (
                            <li
                                key={e.id}
                                className="flex items-center justify-between gap-3 px-4 py-3"
                            >
                                <div>
                                    <p className="text-sm">{e.courseTitle}</p>
                                    <p className="text-xs text-muted-foreground">
                                        {e.completedCount}/{e.totalCount} items
                                    </p>
                                </div>
                                <Link
                                    to={`/courses/${e.courseSlug}`}
                                    className="text-xs text-muted-foreground hover:text-foreground"
                                >
                                    Open →
                                </Link>
                            </li>
                        ))}
                    </ul>
                </section>
            ) : null}
        </div>
    );
}

function StatCard({ label, value }: { label: string; value: string | number }) {
    return (
        <Card>
            <CardHeader className="pb-2">
                <CardDescription>{label}</CardDescription>
            </CardHeader>
            <CardContent>
                <p className="text-2xl font-semibold tracking-tight">{value}</p>
            </CardContent>
        </Card>
    );
}
