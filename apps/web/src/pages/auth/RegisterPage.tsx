import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { authErrorMessage, registerWithEmail, signInWithGoogle } from '@/lib/authActions';

export default function RegisterPage() {
    const navigate = useNavigate();
    const [displayName, setDisplayName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);

    async function handleGoogle(): Promise<void> {
        setError(null);
        setBusy(true);
        try {
            await signInWithGoogle();
            navigate('/dashboard', { replace: true });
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
            await registerWithEmail(email, password, displayName);
            navigate('/verify-email', { replace: true });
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
                    <h1 className="text-2xl font-semibold tracking-tight">Create your account</h1>
                    <p className="text-sm text-muted-foreground">Free forever. No credit card.</p>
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
                        <Label htmlFor="displayName">Name</Label>
                        <Input
                            id="displayName"
                            autoComplete="name"
                            required
                            value={displayName}
                            onChange={(e) => setDisplayName(e.target.value)}
                            disabled={busy}
                        />
                    </div>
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
                        <Label htmlFor="password">Password</Label>
                        <Input
                            id="password"
                            type="password"
                            autoComplete="new-password"
                            required
                            minLength={6}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            disabled={busy}
                        />
                        <p className="text-xs text-muted-foreground">At least 6 characters.</p>
                    </div>

                    {error ? (
                        <p className="text-sm text-destructive" role="alert">
                            {error}
                        </p>
                    ) : null}

                    <Button type="submit" className="w-full" disabled={busy}>
                        {busy ? 'Creating account…' : 'Create account'}
                    </Button>
                </form>

                <p className="text-center text-sm text-muted-foreground">
                    Already have an account?{' '}
                    <Link to="/login" className="text-foreground hover:underline">
                        Sign in
                    </Link>
                </p>
            </div>
        </div>
    );
}
