import type { SubmissionSummary } from '@codesikhe/shared';
import { VerdictBadge } from './VerdictBadge';
import { formatRelative } from '@/lib/format';

interface Props {
    submissions: SubmissionSummary[];
    isLoading: boolean;
    /** Optional — called when a submission row is clicked. */
    onSelect?: (id: string) => void;
}

export function SubmissionList({ submissions, isLoading, onSelect }: Props) {
    if (isLoading) {
        return <p className="text-sm text-muted-foreground">Loading submissions…</p>;
    }
    if (submissions.length === 0) {
        return (
            <p className="text-sm text-muted-foreground">
                You haven&apos;t submitted this problem yet.
            </p>
        );
    }
    return (
        <ul className="divide-y divide-border rounded-md border border-border">
            {submissions.map((s) => (
                <li key={s.id} className="flex items-center justify-between gap-3 px-3 py-2">
                    <button
                        onClick={() => onSelect?.(s.id)}
                        className="flex items-center gap-3 text-left flex-1 hover:opacity-80"
                    >
                        <VerdictBadge
                            verdict={s.verdict}
                            passed={s.passedCount}
                            total={s.totalCount}
                        />
                        <span className="text-xs text-muted-foreground">{s.language}</span>
                    </button>
                    <span className="text-xs text-muted-foreground shrink-0">
                        {formatRelative(s.createdAt)}
                    </span>
                </li>
            ))}
        </ul>
    );
}
