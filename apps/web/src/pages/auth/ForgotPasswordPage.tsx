import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { authErrorMessage, sendResetEmail } from '@/lib/authActions';

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState('');
    const [sent, setSent] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);

    async function handleSubmit(e: FormEvent): Promise<void> {
        e.preventDefault();
        setError(null);
        setBusy(true);
        try {
            await sendResetEmail(email);
            setSent(true);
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
                    <h1 className="text-2xl font-semibold tracking-tight">Reset your password</h1>
                    <p className="text-sm text-muted-foreground">
                        We&apos;ll email you a link to reset it.
                    </p>
                </div>

                {sent ? (
                    <div className="rounded-md border border-border bg-muted/40 p-4 text-sm space-y-2">
                        <p className="font-medium">Check your inbox.</p>
                        <p className="text-muted-foreground">
                            If an account exists for <strong>{email}</strong>, the reset link is on
                            its way. Don&apos;t forget to check spam.
                        </p>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-4">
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

                        {error ? (
                            <p className="text-sm text-destructive" role="alert">
                                {error}
                            </p>
                        ) : null}

                        <Button type="submit" className="w-full" disabled={busy}>
                            {busy ? 'Sending…' : 'Send reset link'}
                        </Button>
                    </form>
                )}

                <p className="text-center text-sm text-muted-foreground">
                    <Link to="/login" className="text-foreground hover:underline">
                        Back to sign in
                    </Link>
                </p>
            </div>
        </div>
    );
}
