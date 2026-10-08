import { Link } from 'react-router-dom';
import type { CourseSummary } from '@codesikhe/shared';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

interface Props {
    course: CourseSummary;
}

const TYPE_LABEL: Record<CourseSummary['type'], string> = {
    LEARN: 'Learn',
    PRACTICE: 'Practice',
    SKILL_TEST: 'Skill Test',
};

export function CourseCard({ course }: Props) {
    return (
        <Link
            to={`/courses/${course.slug}`}
            className="block focus:outline-none focus:ring-2 focus:ring-ring rounded-lg"
        >
            <Card className="h-full transition-colors hover:border-foreground/30">
                <CardHeader>
                    <div className="flex items-start justify-between gap-2">
                        <CardTitle className="text-base">{course.title}</CardTitle>
                        <span className="text-xs font-mono shrink-0 text-muted-foreground">
                            {course.code}
                        </span>
                    </div>
                    <CardDescription className="line-clamp-2">{course.description}</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-wrap gap-2 text-xs">
                        <span className="rounded-full border border-border px-2 py-0.5">
                            {TYPE_LABEL[course.type]}
                        </span>
                        <span className="text-muted-foreground">{course.moduleCount} modules</span>
                        <span className="text-muted-foreground">·</span>
                        <span className="text-muted-foreground">{course.itemCount} items</span>
                    </div>
                </CardContent>
            </Card>
        </Link>
    );
}
