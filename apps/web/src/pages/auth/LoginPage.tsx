import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { authErrorMessage, signInWithEmail, signInWithGoogle } from '@/lib/authActions';

interface LocationState {
    from?: string;
}

export default function LoginPage() {
    const navigate = useNavigate();
    const location = useLocation();
    const state = (location.state ?? {}) as LocationState;
    const redirectTo = state.from ?? '/dashboard';

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);

    async function handleGoogle(): Promise<void> {
        setError(null);
        setBusy(true);
        try {
            await signInWithGoogle();
            // If we got here (popup flow), we're signed in. The redirect flow
            // navigates away and comes back — App.tsx handles the result.
            navigate(redirectTo, { replace: true });
        } catch (err) {
            setError(authErrorMessage(err));
        } finally {
            setBusy(false);
        }
    }

    async function handleEmail(e: FormEvent): Promise<void> {
        e.preventDefault();
        setError(null);
        setBusy(true);
        try {
            await signInWithEmail(email, password);
            navigate(redirectTo, { replace: true });
        } catch (err) {
            setError(authErrorMessage(err));
        } finally {
            setBusy(false);
        }
    }

    return (
        <div className="min-h-[calc(100vh-3.5rem)] flex items-center justify-center p-6">
            <div className="w-full max-w-sm space-y-6">
                <div className="space-y-1 text-center">
                    <h1 className="text-2xl font-semibold tracking-tight">Welcome back</h1>
                    <p className="text-sm text-muted-foreground">Sign in to continue learning.</p>
                </div>

                <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => void handleGoogle()}
                    disabled={busy}
                >
                    Continue with Google
                </Button>

                <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                        <span className="w-full border-t border-border" />
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                        <span className="bg-background px-2 text-muted-foreground">or</span>
                    </div>
                </div>

                <form onSubmit={handleEmail} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input
                            id="email"
                            type="email"
                            autoComplete="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            disabled={busy}
                        />
                    </div>
                    <div className="space-y-2">
                        <div className="flex items-center justify-between">
                            <Label htmlFor="password">Password</Label>
                            <Link
                                to="/forgot-password"
                                className="text-xs text-muted-foreground hover:text-foreground"
                            >
                                Forgot?
                            </Link>
                        </div>
                        <Input
                            id="password"
                            type="password"
                            autoComplete="current-password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            disabled={busy}
                        />
                    </div>

                    {error ? (
                        <p className="text-sm text-destructive" role="alert">
                            {error}
                        </p>
                    ) : null}

                    <Button type="submit" className="w-full" disabled={busy}>
                        {busy ? 'Signing in…' : 'Sign in'}
                    </Button>
                </form>

                <p className="text-center text-sm text-muted-foreground">
                    Don&apos;t have an account?{' '}
                    <Link to="/register" className="text-foreground hover:underline">
                        Sign up
                    </Link>
                </p>
            </div>
        </div>
    );
}
