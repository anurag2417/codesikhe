import type { LevelWithCourses } from '@codesikhe/shared';
import { CourseCard } from './CourseCard';

interface Props {
    level: LevelWithCourses;
    index: number;
}

export function LevelSection({ level, index }: Props) {
    return (
        <section className="space-y-4">
            <header className="flex items-baseline gap-3">
                <span className="text-xs font-mono text-muted-foreground">Level {index + 1}</span>
                <h2 className="text-xl font-semibold tracking-tight">{level.title}</h2>
            </header>
            {level.description ? (
                <p className="text-sm text-muted-foreground">{level.description}</p>
            ) : null}
            {level.courses.length === 0 ? (
                <p className="text-sm text-muted-foreground italic">No courses yet.</p>
            ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {level.courses.map((course) => (
                        <CourseCard key={course.id} course={course} />
                    ))}
                </div>
            )}
        </section>
    );
}
