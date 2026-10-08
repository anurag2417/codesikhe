import { Button } from '@/components/ui/button';

interface Props {
    open: boolean;
    onClose: () => void;
    onFocusStdin: () => void;
}

export function InputReminderDialog({ open, onClose, onFocusStdin }: Props) {
    if (!open) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="input-reminder-title"
            onClick={onClose}
        >
            <div
                className="w-full max-w-md rounded-lg border border-border bg-background p-6 shadow-lg space-y-4"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="space-y-1">
                    <h2 id="input-reminder-title" className="text-lg font-semibold">
                        This program reads input
                    </h2>
                    <p className="text-sm text-muted-foreground">
                        Your code uses{' '}
                        <code className="font-mono text-xs px-1 rounded bg-muted">input()</code> or{' '}
                        <code className="font-mono text-xs px-1 rounded bg-muted">gets</code>, but
                        the Standard Input box is empty. Your program will fail with a &quot;no
                        input&quot; error unless you provide values.
                    </p>
                </div>

                <ul className="text-sm text-muted-foreground list-disc list-inside space-y-1">
                    <li>Type each input value on its own line.</li>
                    <li>Match the order your program reads them.</li>
                    <li>Press Run again when you&apos;re ready.</li>
                </ul>

                <div className="flex flex-wrap justify-end gap-2 pt-1">
                    <Button variant="ghost" size="sm" onClick={onClose}>
                        Run anyway
                    </Button>
                    <Button
                        size="sm"
                        onClick={() => {
                            onFocusStdin();
                            onClose();
                        }}
                    >
                        Add input
                    </Button>
                </div>
            </div>
        </div>
    );
}
