import { Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Footer } from './Footer';

/**
 * Default layout for public and learner pages: Navbar on top, main content
 * in the middle, Footer at the bottom. Uses a flex column so the footer
 * always sticks to the bottom on short pages.
 */
export function AppShell() {
    return (
        <div className="min-h-screen flex flex-col bg-background text-foreground">
            <Navbar />
            <main className="flex-1">
                <Outlet />
            </main>
            <Footer />
        </div>
    );
}
