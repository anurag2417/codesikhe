import { Button } from '@/components/ui/button';
import { LanguageSelect } from './LanguageSelect';

interface Props {
    isRunning: boolean;
    onRun: () => void;
    onReset?: () => void;
    runtimeStatus: 'idle' | 'loading' | 'ready' | 'error';
}

export function RunToolbar({ isRunning, onRun, onReset, runtimeStatus }: Props) {
    const label = isRunning
        ? 'Running…'
        : runtimeStatus === 'loading'
          ? 'Loading… then Run'
          : 'Run';

    return (
        <div className="flex flex-wrap items-center gap-2">
            <LanguageSelect disabled={isRunning} />

            <Button size="sm" onClick={onRun} disabled={isRunning}>
                {label}
            </Button>

            {onReset ? (
                <Button size="sm" variant="ghost" onClick={onReset} disabled={isRunning}>
                    Reset
                </Button>
            ) : null}

            <div className="ml-auto text-xs text-muted-foreground">
                {runtimeStatus === 'loading' ? 'Loading runtime…' : null}
                {runtimeStatus === 'ready' ? 'Ready' : null}
                {runtimeStatus === 'error' ? (
                    <span className="text-destructive">Runtime failed to load</span>
                ) : null}
            </div>
        </div>
    );
}
