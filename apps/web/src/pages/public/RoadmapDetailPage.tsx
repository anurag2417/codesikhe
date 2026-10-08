import { Link, useParams } from 'react-router-dom';
import { buttonVariants } from '@/components/ui/button';
import { LevelSection } from '@/components/course/LevelSection';
import { useRoadmap } from '@/api/catalog';

export default function RoadmapDetailPage() {
    const { slug } = useParams<{ slug: string }>();
    const { data, isLoading, error } = useRoadmap(slug);

    if (isLoading) {
        return (
            <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-12">
                <div className="h-8 w-64 rounded bg-muted animate-pulse mb-4" />
                <div className="h-20 w-full rounded bg-muted/50 animate-pulse" />
            </div>
        );
    }

    if (error || !data) {
        return (
            <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-12 space-y-4">
                <h1 className="text-3xl font-semibold tracking-tight">Roadmap not found</h1>
                <p className="text-sm text-muted-foreground">
                    The roadmap you&apos;re looking for doesn&apos;t exist or isn&apos;t published.
                </p>
                <Link to="/roadmaps" className={buttonVariants({ variant: 'outline' })}>
                    Back to all roadmaps
                </Link>
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-12 space-y-12">
            <nav className="text-xs text-muted-foreground">
                <Link to="/roadmaps" className="hover:text-foreground">
                    Roadmaps
                </Link>
                <span className="mx-2">/</span>
                <span>{data.title}</span>
            </nav>

            <header className="space-y-4 max-w-3xl">
                <div className="flex items-center gap-3">
                    <span className="text-xs font-mono text-muted-foreground">{data.code}</span>
                    {data.hasCertificate ? (
                        <span className="text-xs rounded-full border border-border px-2 py-0.5">
                            Certificate
                        </span>
                    ) : null}
                </div>
                <h1 className="text-4xl font-semibold tracking-tight">{data.title}</h1>
                <p className="text-base text-muted-foreground">{data.description}</p>
                <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
                    <span>{data.levelCount} levels</span>
                    <span>·</span>
                    <span>{data.courseCount} courses</span>
                    {data.estimatedWeeks ? (
                        <>
                            <span>·</span>
                            <span>~{data.estimatedWeeks} weeks</span>
                        </>
                    ) : null}
                </div>
            </header>

            <div className="space-y-12">
                {data.levels.map((level, i) => (
                    <LevelSection key={level.id} level={level} index={i} />
                ))}
            </div>
        </div>
    );
}
