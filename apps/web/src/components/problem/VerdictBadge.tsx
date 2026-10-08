import type { Verdict } from '@codesikhe/shared';

interface Props {
    verdict: Verdict;
    passed?: number;
    total?: number;
}

const STYLE: Record<Verdict, { label: string; className: string }> = {
    AC: {
        label: 'Accepted',
        className: 'text-emerald-400 border-emerald-400/50 bg-emerald-400/10',
    },
    WA: { label: 'Wrong Answer', className: 'text-red-400 border-red-400/50 bg-red-400/10' },
    TLE: {
        label: 'Time Limit Exceeded',
        className: 'text-amber-400 border-amber-400/50 bg-amber-400/10',
    },
    RE: {
        label: 'Runtime Error',
        className: 'text-orange-400 border-orange-400/50 bg-orange-400/10',
    },
    CE: { label: 'Compile Error', className: 'text-red-400 border-red-400/50 bg-red-400/10' },
};

export function VerdictBadge({ verdict, passed, total }: Props) {
    const s = STYLE[verdict];
    return (
        <span
            className={`inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-sm font-medium ${s.className}`}
        >
            <span>{s.label}</span>
            {passed !== undefined && total !== undefined ? (
                <span className="text-xs opacity-80">
                    {passed}/{total}
                </span>
            ) : null}
        </span>
    );
}
