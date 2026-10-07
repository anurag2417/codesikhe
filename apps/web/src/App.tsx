import { Button } from '@/components/ui/button';

export default function App() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
            <div className="flex flex-col items-center gap-4">
                <h1 className="text-3xl font-bold tracking-tight">CodeSikhe</h1>
                <p className="text-muted-foreground">Phase 1 boot OK</p>
                <Button
                    onClick={() => {
                        console.info('CodeSikhe boot check');
                    }}
                >
                    Boot check
                </Button>
            </div>
        </div>
    );
}
