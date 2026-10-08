import { Link, useParams } from 'react-router-dom';
import { buttonVariants } from '@/components/ui/button';
import { useCourse } from '@/api/catalog';
import { useEnroll, useMyEnrollments } from '@/api/enrollments';
import { useAuth } from '@/hooks/useAuth';
import type { CourseDetail, ItemSummary } from '@codesikhe/shared';

const TYPE_LABEL: Record<CourseDetail['type'], string> = {
    LEARN: 'Learn',
    PRACTICE: 'Practice',
    SKILL_TEST: 'Skill Test',
};

const ITEM_TYPE_LABEL: Record<ItemSummary['type'], string> = {
    READING: 'Reading',
    MCQ: 'Quiz',
    CODING: 'Code',
};

export default function CourseDetailPage() {
    const { slug } = useParams<{ slug: string }>();
    const { data: course, isLoading, error } = useCourse(slug);
    const { isAuthenticated } = useAuth();
    const { data: enrollments } = useMyEnrollments();
    const enroll = useEnroll();

    const existingEnrollment = course
        ? enrollments?.find((e) => e.courseId === course.id)
        : undefined;

    if (isLoading) {
        return (
            <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-12">
                <div className="h-8 w-64 rounded bg-muted animate-pulse mb-4" />
                <div className="h-20 w-full rounded bg-muted/50 animate-pulse" />
            </div>
        );
    }

    if (error || !course) {
        return (
            <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-12 space-y-4">
                <h1 className="text-3xl font-semibold tracking-tight">Course not found</h1>
                <p className="text-sm text-muted-foreground">
                    This course doesn&apos;t exist or isn&apos;t published.
                </p>
                <Link to="/roadmaps" className={buttonVariants({ variant: 'outline' })}>
                    Back to roadmaps
                </Link>
            </div>
        );
    }

    async function handleEnroll(): Promise<void> {
        if (!course) return;
        await enroll.mutateAsync(course.id);
    }

    return (
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-12 space-y-8">
            <nav className="text-xs text-muted-foreground">
                <Link to="/roadmaps" className="hover:text-foreground">
                    Roadmaps
                </Link>
                <span className="mx-2">/</span>
                <span>{course.title}</span>
            </nav>

            <header className="space-y-4">
                <div className="flex flex-wrap items-center gap-3">
                    <span className="text-xs font-mono text-muted-foreground">{course.code}</span>
                    <span className="text-xs rounded-full border border-border px-2 py-0.5">
                        {TYPE_LABEL[course.type]}
                    </span>
                    <span className="text-xs text-muted-foreground">
                        {course.moduleCount} modules · {course.itemCount} items
                    </span>
                </div>
                <h1 className="text-3xl font-semibold tracking-tight">{course.title}</h1>
                <p className="text-base text-muted-foreground">{course.description}</p>
            </header>

            <div className="flex flex-wrap items-center gap-3">
                {!isAuthenticated ? (
                    <Link to="/register" className={buttonVariants()}>
                        Sign up to enroll
                    </Link>
                ) : existingEnrollment ? (
                    <>
                        <Link to="/my-courses" className={buttonVariants()}>
                            Continue in My Courses
                        </Link>
                        <span className="text-xs text-muted-foreground">
                            {existingEnrollment.completedCount}/{existingEnrollment.totalCount}{' '}
                            items complete
                        </span>
                    </>
                ) : (
                    <button
                        onClick={() => void handleEnroll()}
                        disabled={enroll.isPending}
                        className={buttonVariants()}
                    >
                        {enroll.isPending ? 'Enrolling…' : 'Enroll for free'}
                    </button>
                )}
                {enroll.error ? (
                    <span className="text-xs text-destructive">
                        {enroll.error instanceof Error ? enroll.error.message : 'Enrollment failed'}
                    </span>
                ) : null}
            </div>

            <div className="space-y-6">
                {course.modules.map((mod, mi) => (
                    <section key={mod.id} className="space-y-3">
                        <header className="flex items-baseline gap-3">
                            <span className="text-xs font-mono text-muted-foreground">
                                Module {mi + 1}
                            </span>
                            <h2 className="text-lg font-semibold tracking-tight">{mod.title}</h2>
                        </header>
                        {mod.description ? (
                            <p className="text-sm text-muted-foreground">{mod.description}</p>
                        ) : null}
                        <ul className="divide-y divide-border rounded-md border border-border">
                            {mod.items.map((item) => (
                                <li key={item.id} className="flex items-center gap-3 px-4 py-3">
                                    <span className="text-xs text-muted-foreground font-mono w-8 text-right">
                                        {item.orderIndex}
                                    </span>
                                    <span className="text-xs rounded border border-border px-1.5 py-0.5 text-muted-foreground">
                                        {ITEM_TYPE_LABEL[item.type]}
                                    </span>
                                    <span className="text-sm flex-1">{item.title}</span>
                                    {existingEnrollment ? (
                                        <Link
                                            to={`/items/${item.id}`}
                                            className="text-xs text-muted-foreground hover:text-foreground"
                                        >
                                            Open →
                                        </Link>
                                    ) : (
                                        <span className="text-xs text-muted-foreground">
                                            Locked
                                        </span>
                                    )}
                                </li>
                            ))}
                        </ul>
                    </section>
                ))}
            </div>
        </div>
    );
}
