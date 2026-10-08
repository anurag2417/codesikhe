import { useRoadmaps } from '@/api/catalog';
import { RoadmapCard } from '@/components/course/RoadmapCard';

export default function RoadmapsPage() {
    const { data, isLoading, error } = useRoadmaps();

    return (
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-12 space-y-8">
            <header className="space-y-2">
                <h1 className="text-3xl font-semibold tracking-tight">Roadmaps</h1>
                <p className="text-sm text-muted-foreground max-w-2xl">
                    Follow a structured path from beginner to job-ready. Each roadmap has levels,
                    courses, and a certificate at the end.
                </p>
            </header>

            {isLoading ? (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {[1, 2, 3].map((i) => (
                        <div
                            key={i}
                            className="h-40 rounded-lg border border-border bg-muted/30 animate-pulse"
                        />
                    ))}
                </div>
            ) : error ? (
                <div className="rounded-md border border-destructive/40 bg-destructive/10 p-4 text-sm">
                    Could not load roadmaps. Try refreshing the page.
                </div>
            ) : !data || data.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                    No roadmaps published yet. Check back soon.
                </p>
            ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {data.map((roadmap) => (
                        <RoadmapCard key={roadmap.id} roadmap={roadmap} />
                    ))}
                </div>
            )}
        </div>
    );
}
