import { forwardRef } from 'react';
import { useEditorStore } from '@/store/editorStore';

interface Props {
    disabled?: boolean;
}

export const StdinPanel = forwardRef<HTMLTextAreaElement, Props>(function StdinPanel(
    { disabled },
    ref,
) {
    const stdin = useEditorStore((s) => s.stdin);
    const setStdin = useEditorStore((s) => s.setStdin);

    return (
        <div className="space-y-1">
            <label htmlFor="stdin" className="text-xs font-medium text-muted-foreground">
                Standard input (one value per line)
            </label>
            <textarea
                id="stdin"
                ref={ref}
                value={stdin}
                onChange={(e) => setStdin(e.target.value)}
                disabled={disabled}
                spellCheck={false}
                rows={4}
                placeholder="Optional input for your program…"
                className="w-full rounded-md border border-input bg-transparent px-3 py-2 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50 resize-y"
            />
        </div>
    );
});
