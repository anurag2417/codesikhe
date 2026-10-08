interface Props {
    rating: number;
}

function label(rating: number): { text: string; className: string } {
    if (rating <= 2) return { text: 'Easy', className: 'text-emerald-400 border-emerald-400/40' };
    if (rating <= 5) return { text: 'Medium', className: 'text-amber-400 border-amber-400/40' };
    if (rating <= 8) return { text: 'Hard', className: 'text-orange-400 border-orange-400/40' };
    return { text: 'Expert', className: 'text-red-400 border-red-400/40' };
}

export function DifficultyBadge({ rating }: Props) {
    const { text, className } = label(rating);
    return (
        <span
            className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium ${className}`}
        >
            {text}
        </span>
    );
}
