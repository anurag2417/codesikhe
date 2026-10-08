import { Link } from 'react-router-dom';

export function Footer() {
    const year = new Date().getFullYear();
    return (
        <footer className="border-t border-border mt-auto">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
                    <p>© {year} CodeSikhe. Learn to code, free forever.</p>
                    <nav className="flex items-center gap-4">
                        <Link to="/terms" className="hover:text-foreground">
                            Terms
                        </Link>
                        <Link to="/privacy" className="hover:text-foreground">
                            Privacy
                        </Link>
                        <Link to="/verify" className="hover:text-foreground">
                            Verify certificate
                        </Link>
                    </nav>
                </div>
            </div>
        </footer>
    );
}
