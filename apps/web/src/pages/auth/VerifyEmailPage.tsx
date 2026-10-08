import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { authErrorMessage, sendVerificationAgain, signOut } from '@/lib/authActions';

export default function VerifyEmailPage() {
    const navigate = useNavigate();
    const { firebaseUser, user } = useAuth();
    const [message, setMessage] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);

    async function handleResend(): Promise<void> {
        setError(null);
        setMessage(null);
        setBusy(true);
        try {
            await sendVerificationAgain();
            setMessage('Verification email sent. Check your inbox (and spam).');
        } catch (err) {
            setError(authErrorMessage(err));
        } finally {
            setBusy(false);
        }
    }

    async function handleRefresh(): Promise<void> {
        // Reload the Firebase user so emailVerified reflects the latest state.
        if (firebaseUser) {
            await firebaseUser.reload();
            if (firebaseUser.emailVerified) {
                navigate('/dashboard', { replace: true });
                return;
            }
        }
        setMessage('Not verified yet. Click the link in your email, then try again.');
    }

    async function handleSignOut(): Promise<void> {
        await signOut();
        navigate('/login', { replace: true });
    }

    return (
        <div className="min-h-[calc(100vh-3.5rem)] flex items-center justify-center p-6">
            <div className="w-full max-w-md space-y-6">
                <div className="space-y-1 text-center">
                    <h1 className="text-2xl font-semibold tracking-tight">Verify your email</h1>
                    <p className="text-sm text-muted-foreground">
                        We sent a verification link to{' '}
                        <strong className="text-foreground">
                            {firebaseUser?.email ?? user?.email}
                        </strong>
                        . Click it to unlock submitting, AI help, and certificates.
                    </p>
                </div>

                <div className="rounded-md border border-border p-4 text-sm space-y-3">
                    <p className="text-muted-foreground">
                        You can browse the site right now, but most actions need a verified email.
                    </p>
                    <ul className="list-disc list-inside text-muted-foreground space-y-1">
                        <li>Check your spam folder if you don&apos;t see it.</li>
                        <li>The link expires in an hour.</li>
                        <li>You can request a new one below.</li>
                    </ul>
                </div>

                {message ? (
                    <p className="text-sm text-muted-foreground" role="status">
                        {message}
                    </p>
                ) : null}
                {error ? (
                    <p className="text-sm text-destructive" role="alert">
                        {error}
                    </p>
                ) : null}

                <div className="flex flex-col gap-2">
                    <Button onClick={() => void handleRefresh()} variant="default" disabled={busy}>
                        I&apos;ve verified — continue
                    </Button>
                    <Button onClick={() => void handleResend()} variant="outline" disabled={busy}>
                        {busy ? 'Sending…' : 'Resend verification email'}
                    </Button>
                    <Button onClick={() => void handleSignOut()} variant="ghost">
                        Sign out
                    </Button>
                </div>
            </div>
        </div>
    );
}
