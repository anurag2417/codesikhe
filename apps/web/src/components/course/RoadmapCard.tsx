import { Link } from 'react-router-dom';
import type { RoadmapSummary } from '@codesikhe/shared';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

interface Props {
    roadmap: RoadmapSummary;
}

export function RoadmapCard({ roadmap }: Props) {
    return (
        <Link
            to={`/roadmaps/${roadmap.slug}`}
            className="block focus:outline-none focus:ring-2 focus:ring-ring rounded-lg"
        >
            <Card className="h-full transition-colors hover:border-foreground/30">
                <CardHeader>
                    <div className="flex items-start justify-between gap-2">
                        <CardTitle className="text-lg">{roadmap.title}</CardTitle>
                        <span className="text-xs text-muted-foreground font-mono shrink-0">
                            {roadmap.code}
                        </span>
                    </div>
                    <CardDescription className="line-clamp-3">
                        {roadmap.description}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                        <span>{roadmap.levelCount} levels</span>
                        <span>·</span>
                        <span>{roadmap.courseCount} courses</span>
                        {roadmap.estimatedWeeks ? (
                            <>
                                <span>·</span>
                                <span>~{roadmap.estimatedWeeks} weeks</span>
                            </>
                        ) : null}
                        {roadmap.hasCertificate ? (
                            <>
                                <span>·</span>
                                <span>Certificate</span>
                            </>
                        ) : null}
                    </div>
                </CardContent>
            </Card>
        </Link>
    );
}
