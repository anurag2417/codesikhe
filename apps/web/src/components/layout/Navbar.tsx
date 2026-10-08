import { Link, NavLink, useNavigate } from 'react-router-dom';
import type { ReactNode } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { signOut } from '@/lib/authActions';
import { initials } from '@/lib/format';
import { useUiStore } from '@/store/uiStore';
import { Button, buttonVariants } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useIsAdmin } from '@/hooks/useRole';

export function Navbar() {
    const navigate = useNavigate();
    const { user, isAuthenticated, isLoading } = useAuth();
    const isAdmin = useIsAdmin();
    const toggleTheme = useUiStore((s) => s.toggleTheme);
    const theme = useUiStore((s) => s.theme);

    async function handleSignOut(): Promise<void> {
        await signOut();
        navigate('/');
    }

    return (
        <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="flex h-14 items-center justify-between gap-4">
                    <div className="flex items-center gap-6">
                        <Link to="/" className="font-semibold tracking-tight text-lg">
                            CodeSikhe
                        </Link>
                        <nav className="hidden md:flex items-center gap-1">
                            <NavItem to="/roadmaps">Roadmaps</NavItem>
                            <NavItem to="/problems">Problems</NavItem>
                            <NavItem to="/playground">Playground</NavItem>
                        </nav>
                    </div>

                    <div className="flex items-center gap-2">
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={toggleTheme}
                            aria-label="Toggle theme"
                        >
                            {theme === 'dark' ? 'Light' : 'Dark'}
                        </Button>

                        {isLoading ? (
                            <div className="h-8 w-20 rounded bg-muted animate-pulse" />
                        ) : isAuthenticated ? (
                            <DropdownMenu>
                                <DropdownMenuTrigger
                                    className="rounded-full ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring"
                                    aria-label="Account menu"
                                >
                                    <Avatar className="h-8 w-8">
                                        {user?.photoUrl ? (
                                            <AvatarImage src={user.photoUrl} alt="" />
                                        ) : null}
                                        <AvatarFallback>
                                            {initials(user?.displayName ?? user?.email)}
                                        </AvatarFallback>
                                    </Avatar>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="w-56">
                                    <DropdownMenuLabel className="font-normal">
                                        <div className="flex flex-col space-y-1">
                                            <p className="text-sm font-medium leading-none">
                                                {user?.displayName ?? 'User'}
                                            </p>
                                            <p className="text-xs leading-none text-muted-foreground">
                                                {user?.email}
                                            </p>
                                        </div>
                                    </DropdownMenuLabel>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem onSelect={() => navigate('/dashboard')}>
                                        Dashboard
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onSelect={() => navigate('/my-courses')}>
                                        My Courses
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onSelect={() => navigate('/submissions')}>
                                        Submissions
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onSelect={() => navigate('/bookmarks')}>
                                        Bookmarks
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onSelect={() => navigate('/profile')}>
                                        Profile
                                    </DropdownMenuItem>
                                    {isAdmin ? (
                                        <>
                                            <DropdownMenuSeparator />
                                            <DropdownMenuItem onSelect={() => navigate('/admin')}>
                                                Admin
                                            </DropdownMenuItem>
                                        </>
                                    ) : null}
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem onSelect={() => void handleSignOut()}>
                                        Sign out
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        ) : (
                            <>
                                <Link
                                    to="/login"
                                    className={buttonVariants({ variant: 'ghost', size: 'sm' })}
                                >
                                    Log in
                                </Link>
                                <Link to="/register" className={buttonVariants({ size: 'sm' })}>
                                    Sign up
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </header>
    );
}

function NavItem({ to, children }: { to: string; children: ReactNode }) {
    return (
        <NavLink
            to={to}
            className={({ isActive }) =>
                `px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                    isActive
                        ? 'bg-muted text-foreground'
                        : 'text-muted-foreground hover:text-foreground'
                }`
            }
        >
            {children}
        </NavLink>
    );
}
