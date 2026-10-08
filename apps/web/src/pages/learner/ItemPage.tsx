import { Link, useNavigate, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Button, buttonVariants } from '@/components/ui/button';
import { useCourse } from '@/api/catalog';
import { useCompleteReadingItem } from '@/api/progress';
import { useAuth } from '@/hooks/useAuth';
import { api } from '@/lib/apiClient';
import { MarkdownView } from '@/components/markdown/MarkdownView';
import { McqQuestion } from '@/components/mcq/McqQuestion';
import { InlineCodeEditor } from '@/components/editor/InlineCodeEditor';
import type { ItemSummary, ModuleWithItems } from '@codesikhe/shared';

// --- Types ---

interface ItemContextResponse {
    item: {
        id: string;
        type: 'READING' | 'MCQ' | 'CODING';
        orderIndex: number;
        groupTitle: string | null;
        title: string;
        readingMarkdown: string | null;
        problemCode: string | null;
        mcqCode: string | null;
    };
    module: { id: string; title: string; orderIndex: number };
    course: {
        id: string;
        slug: string;
        title: string;
        type: 'LEARN' | 'PRACTICE' | 'SKILL_TEST';
    };
    siblings: string[];
}

// --- Data ---

function useItemContext(itemId: string | undefined) {
    return useQuery({
        queryKey: ['items', itemId] as const,
        queryFn: () => api.get<ItemContextResponse>(`/items/${encodeURIComponent(itemId!)}`),
        enabled: Boolean(itemId),
        staleTime: 30_000,
    });
}

// --- Page ---

export default function ItemPage() {
    const navigate = useNavigate();
    const { itemId } = useParams<{ itemId: string }>();
    const { isAuthenticated } = useAuth();

    const { data: context, isLoading, error } = useItemContext(itemId);
    const courseSlug = context?.course.slug;
    const { data: course } = useCourse(courseSlug);
    const completeReading = useCompleteReadingItem();

    // --- Loading ---
    if (isLoading) {
        return (
            <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-12">
                <div className="h-8 w-64 rounded bg-muted animate-pulse mb-4" />
                <div className="h-40 w-full rounded bg-muted/50 animate-pulse" />
            </div>
        );
    }

    // --- Not authenticated ---
    if (!isAuthenticated) {
        return (
            <EmptyState
                title="Sign in to view this item"
                description="Course content is only available to enrolled learners."
                cta={{ to: '/login', label: 'Sign in' }}
            />
        );
    }

    // --- Error / not found ---
    if (error || !context) {
        return (
            <EmptyState
                title="Item not found"
                description="This item doesn't exist, or you're not enrolled in the course that contains it."
                cta={{ to: '/my-courses', label: 'Back to my courses' }}
            />
        );
    }

    // --- Find the next item ---
    const currentIndex = context.siblings.findIndex((id) => id === context.item.id);
    const nextItemId =
        currentIndex >= 0 && currentIndex < context.siblings.length - 1
            ? context.siblings[currentIndex + 1]!
            : null;

    async function handleCompleteReading(): Promise<void> {
        if (!context) return;
        await completeReading.mutateAsync(context.item.id);
        if (nextItemId) navigate(`/items/${nextItemId}`);
    }

    return (
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8 grid gap-8 lg:grid-cols-[1fr_280px]">
            <main className="space-y-6">
                <nav className="text-xs text-muted-foreground">
                    <Link to="/my-courses" className="hover:text-foreground">
                        My Courses
                    </Link>
                    <span className="mx-2">/</span>
                    <Link to={`/courses/${context.course.slug}`} className="hover:text-foreground">
                        {context.course.title}
                    </Link>
                    <span className="mx-2">/</span>
                    <span>{context.item.title}</span>
                </nav>

                <header className="space-y-2">
                    <div className="flex items-center gap-2 text-xs">
                        <span className="rounded border border-border px-1.5 py-0.5 text-muted-foreground">
                            {context.item.type === 'READING'
                                ? 'Reading'
                                : context.item.type === 'MCQ'
                                  ? 'Quiz'
                                  : 'Code'}
                        </span>
                        <span className="text-muted-foreground">{context.module.title}</span>
                    </div>
                    <h1 className="text-2xl font-semibold tracking-tight">{context.item.title}</h1>
                </header>

                {context.item.type === 'READING' ? (
                    <div className="space-y-6">
                        {context.item.readingMarkdown ? (
                            <MarkdownView markdown={context.item.readingMarkdown} />
                        ) : (
                            <p className="text-sm text-muted-foreground italic">
                                This reading has no content yet.
                            </p>
                        )}
                        <div className="pt-4 border-t border-border">
                            <Button
                                onClick={() => void handleCompleteReading()}
                                disabled={completeReading.isPending}
                            >
                                {completeReading.isPending
                                    ? 'Marking…'
                                    : nextItemId
                                      ? 'Mark complete and continue'
                                      : 'Mark complete'}
                            </Button>
                        </div>
                    </div>
                ) : context.item.type === 'MCQ' && context.item.mcqCode ? (
                    <div className="rounded-md border border-border p-4">
                        <McqQuestion code={context.item.mcqCode} />
                    </div>
                ) : context.item.type === 'CODING' && context.item.problemCode ? (
                    <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2">
                            <p className="text-sm text-muted-foreground">
                                Problem{' '}
                                <span className="font-mono text-foreground">
                                    {context.item.problemCode}
                                </span>
                            </p>
                            <Link
                                to={`/problems/${context.item.problemCode}`}
                                className="text-xs text-muted-foreground hover:text-foreground"
                            >
                                Open in Problem Bank →
                            </Link>
                        </div>
                        <InlineCodeEditor
                            problemCode={context.item.problemCode}
                            scope={`item-${context.item.id}`}
                        />
                    </div>
                ) : (
                    <PlaceholderCard
                        title="Item not available"
                        description="This item has no linked content yet."
                    />
                )}

                <div className="flex items-center justify-between pt-4 border-t border-border">
                    <Link
                        to={`/courses/${context.course.slug}`}
                        className={buttonVariants({ variant: 'ghost', size: 'sm' })}
                    >
                        ← Back to course
                    </Link>
                    {nextItemId ? (
                        <Link
                            to={`/items/${nextItemId}`}
                            className={buttonVariants({ size: 'sm' })}
                        >
                            Next →
                        </Link>
                    ) : null}
                </div>
            </main>

            <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                    Course outline
                </p>
                {course ? (
                    <OutlineNav
                        modules={course.modules}
                        currentItemId={context.item.id}
                        itemBasePath="/items"
                    />
                ) : (
                    <div className="h-32 w-full rounded bg-muted/40 animate-pulse" />
                )}
            </aside>
        </div>
    );
}

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

function OutlineNav({
    modules,
    currentItemId,
    itemBasePath,
}: {
    modules: ModuleWithItems[];
    currentItemId: string;
    itemBasePath: string;
}) {
    return (
        <nav className="space-y-3">
            {modules.map((mod) => (
                <div key={mod.id} className="space-y-1">
                    <p className="text-xs font-medium text-muted-foreground">{mod.title}</p>
                    <ul className="space-y-0.5">
                        {mod.items.map((item: ItemSummary) => {
                            const isCurrent = item.id === currentItemId;
                            return (
                                <li key={item.id}>
                                    <Link
                                        to={`${itemBasePath}/${item.id}`}
                                        className={`block text-sm rounded px-2 py-1 ${
                                            isCurrent
                                                ? 'bg-muted text-foreground font-medium'
                                                : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                                        }`}
                                    >
                                        {item.title}
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                </div>
            ))}
        </nav>
    );
}

function PlaceholderCard({
    title,
    description,
    cta,
}: {
    title: string;
    description: string;
    cta?: { to: string; label: string };
}) {
    return (
        <div className="rounded-md border border-dashed border-border p-6 space-y-3">
            <p className="text-sm font-medium">{title}</p>
            <p className="text-sm text-muted-foreground">{description}</p>
            {cta ? (
                <Link to={cta.to} className={buttonVariants({ variant: 'outline', size: 'sm' })}>
                    {cta.label}
                </Link>
            ) : null}
        </div>
    );
}

function EmptyState({
    title,
    description,
    cta,
}: {
    title: string;
    description: string;
    cta?: { to: string; label: string };
}) {
    return (
        <div className="mx-auto max-w-xl px-4 py-20 text-center space-y-4">
            <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
            <p className="text-sm text-muted-foreground">{description}</p>
            {cta ? (
                <Link to={cta.to} className={buttonVariants()}>
                    {cta.label}
                </Link>
            ) : null}
        </div>
    );
}
