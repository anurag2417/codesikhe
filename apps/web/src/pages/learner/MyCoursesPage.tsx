import { Link } from 'react-router-dom';
import { buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useMyEnrollments } from '@/api/enrollments';
import { useAuth } from '@/hooks/useAuth';
import type { EnrollmentSummary } from '@codesikhe/shared';

const TYPE_LABEL: Record<EnrollmentSummary['courseType'], string> = {
    LEARN: 'Learn',
    PRACTICE: 'Practice',
    SKILL_TEST: 'Skill Test',
};

export default function MyCoursesPage() {
    const { user } = useAuth();
    const { data, isLoading, error } = useMyEnrollments();

    return (
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-12 space-y-8">
            <header className="space-y-1">
                <h1 className="text-3xl font-semibold tracking-tight">My Courses</h1>
                <p className="text-sm text-muted-foreground">
                    {user?.displayName ? `Welcome back, ${user.displayName}. ` : ''}
                    Pick up where you left off.
                </p>
            </header>

            {isLoading ? (
                <div className="grid gap-4 sm:grid-cols-2">
                    {[1, 2].map((i) => (
                        <div
                            key={i}
                            className="h-32 rounded-lg border border-border bg-muted/30 animate-pulse"
                        />
                    ))}
                </div>
            ) : error ? (
                <p className="text-sm text-destructive">Could not load your courses.</p>
            ) : !data || data.length === 0 ? (
                <Card>
                    <CardHeader>
                        <CardTitle>You haven&apos;t enrolled in anything yet</CardTitle>
                        <CardDescription>
                            Browse the roadmaps and enroll in a course to get started.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Link to="/roadmaps" className={buttonVariants()}>
                            Browse roadmaps
                        </Link>
                    </CardContent>
                </Card>
            ) : (
                <div className="grid gap-4 sm:grid-cols-2">
                    {data.map((e) => (
                        <EnrollmentCard key={e.id} enrollment={e} />
                    ))}
                </div>
            )}
        </div>
    );
}

function EnrollmentCard({ enrollment }: { enrollment: EnrollmentSummary }) {
    const pct =
        enrollment.totalCount > 0
            ? Math.round((enrollment.completedCount / enrollment.totalCount) * 100)
            : 0;

    return (
        <Card>
            <CardHeader>
                <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-base leading-tight">
                        {enrollment.courseTitle}
                    </CardTitle>
                    <span className="text-xs rounded-full border border-border px-2 py-0.5 shrink-0">
                        {TYPE_LABEL[enrollment.courseType]}
                    </span>
                </div>
                <CardDescription>
                    {enrollment.completedCount} of {enrollment.totalCount} items complete
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
                <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
                    <div
                        className="h-full bg-primary transition-all"
                        style={{ width: `${pct}%` }}
                    />
                </div>
                <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">{pct}%</span>
                    <Link
                        to={`/courses/${enrollment.courseSlug}`}
                        className={buttonVariants({ variant: 'outline', size: 'sm' })}
                    >
                        {enrollment.completedCount === 0 ? 'Start' : 'Continue'}
                    </Link>
                </div>
            </CardContent>
        </Card>
    );
}
