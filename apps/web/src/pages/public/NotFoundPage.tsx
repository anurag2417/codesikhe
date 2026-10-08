import { Link } from 'react-router-dom';
import { buttonVariants } from '@/components/ui/button';

export default function NotFoundPage() {
    return (
        <div className="min-h-[calc(100vh-3.5rem)] flex items-center justify-center p-6">
            <div className="max-w-md text-center space-y-4">
                <p className="text-6xl font-semibold tracking-tight text-muted-foreground">404</p>
                <h1 className="text-2xl font-semibold tracking-tight">Page not found</h1>
                <p className="text-sm text-muted-foreground">
                    The page you&apos;re looking for doesn&apos;t exist or has moved.
                </p>
                <div className="flex justify-center gap-3 pt-2">
                    <Link to="/" className={buttonVariants()}>
                        Go home
                    </Link>
                    <Link to="/roadmaps" className={buttonVariants({ variant: 'outline' })}>
                        Browse roadmaps
                    </Link>
                </div>
            </div>
        </div>
    );
}
