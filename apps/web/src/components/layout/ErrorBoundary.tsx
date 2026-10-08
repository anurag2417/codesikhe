import { Component, type ErrorInfo, type ReactNode } from 'react';
import { reportError } from '@/lib/sentry';

interface Props {
    children?: ReactNode;
    fallback?: ReactNode;
}

interface State {
    error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
    state: State = { error: null };

    static getDerivedStateFromError(error: Error): State {
        return { error };
    }

    override componentDidCatch(error: Error, info: ErrorInfo): void {
        console.error('[ErrorBoundary]', error, info);
        reportError(error, { componentStack: info.componentStack });
    }

    reset = (): void => {
        this.setState({ error: null });
    };

    override render(): ReactNode {
        if (this.state.error) {
            if (this.props.fallback) return this.props.fallback;
            return (
                <div className="min-h-[60vh] flex items-center justify-center bg-background text-foreground p-6">
                    <div className="max-w-md text-center space-y-4">
                        <h1 className="text-2xl font-semibold">Something broke.</h1>
                        <p className="text-muted-foreground text-sm">
                            The app hit an unexpected error. You can try again, or refresh the page.
                        </p>
                        <pre className="text-xs text-left bg-muted p-3 rounded overflow-auto max-h-40">
                            {this.state.error.message}
                        </pre>
                        <div className="flex gap-2 justify-center">
                            <button
                                onClick={this.reset}
                                className="px-4 py-2 rounded-md bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90"
                            >
                                Try again
                            </button>
                            <button
                                onClick={() => window.location.reload()}
                                className="px-4 py-2 rounded-md border border-border text-sm font-medium hover:bg-muted"
                            >
                                Reload
                            </button>
                        </div>
                    </div>
                </div>
            );
        }
        return this.props.children ?? null;
    }
}
