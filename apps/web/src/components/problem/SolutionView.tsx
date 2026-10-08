import { MarkdownView } from '@/components/markdown/MarkdownView';

interface Props {
    solutionMd: string | null;
    solutionUnlocked: boolean;
    isAuthenticated: boolean;
}

export function SolutionView({ solutionMd, solutionUnlocked, isAuthenticated }: Props) {
    if (!isAuthenticated) {
        return (
            <p className="text-sm text-muted-foreground">
                Sign in to see the solution after attempting the problem.
            </p>
        );
    }

    if (!solutionUnlocked) {
        return (
            <div className="rounded-md border border-dashed border-border p-4 text-sm text-muted-foreground">
                <p>
                    The solution unlocks after you solve this problem, or after
                    <span className="font-medium text-foreground"> 3 failed attempts</span>.
                </p>
            </div>
        );
    }

    if (!solutionMd) {
        return (
            <p className="text-sm text-muted-foreground">
                No written solution provided by the author yet.
            </p>
        );
    }

    return <MarkdownView markdown={solutionMd} />;
}
