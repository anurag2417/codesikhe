import { useState } from 'react';
import { Button } from '@/components/ui/button';

interface Props {
    hints: string[];
}

export function HintList({ hints }: Props) {
    const [revealedCount, setRevealedCount] = useState(0);

    if (hints.length === 0) {
        return <p className="text-sm text-muted-foreground">No hints for this problem.</p>;
    }

    const canRevealMore = revealedCount < hints.length;

    return (
        <div className="space-y-3">
            {hints.slice(0, revealedCount).map((hint, i) => (
                <div key={i} className="rounded-md border border-border bg-muted/30 p-3 text-sm">
                    <p className="text-xs font-medium text-muted-foreground mb-1">Hint {i + 1}</p>
                    <p className="whitespace-pre-wrap">{hint}</p>
                </div>
            ))}

            {canRevealMore ? (
                <Button variant="outline" size="sm" onClick={() => setRevealedCount((c) => c + 1)}>
                    {revealedCount === 0
                        ? `Show first hint (${hints.length} total)`
                        : `Show next hint (${hints.length - revealedCount} left)`}
                </Button>
            ) : (
                <p className="text-xs text-muted-foreground">All hints revealed.</p>
            )}
        </div>
    );
}
