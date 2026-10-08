import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { api, ApiError } from '@/lib/apiClient';
import { initials, formatDate } from '@/lib/format';
import { signOut } from '@/lib/authActions';
import { useAuth } from '@/hooks/useAuth';
import { useAuthStore, type AppUser } from '@/store/authStore';

interface UpdateResponse {
    user: AppUser;
}

interface DeleteResponse {
    deleted: boolean;
    deletedRows: Record<string, number>;
    firebaseDeleted: boolean;
}

export default function ProfilePage() {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const { user, firebaseUser } = useAuth();
    const setAppUser = useAuthStore((s) => s.setAppUser);

    const [displayName, setDisplayName] = useState(user?.displayName ?? '');
    const [saving, setSaving] = useState(false);
    const [saveMessage, setSaveMessage] = useState<string | null>(null);
    const [saveError, setSaveError] = useState<string | null>(null);

    const [confirmingDelete, setConfirmingDelete] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState<string | null>(null);

    if (!user) return null;

    async function handleSave(e: FormEvent): Promise<void> {
        e.preventDefault();
        setSaveMessage(null);
        setSaveError(null);
        setSaving(true);
        try {
            const res = await api.patch<UpdateResponse>('/users/me', {
                displayName: displayName.trim(),
            });
            setAppUser(res.user);
            setSaveMessage('Saved.');
        } catch (err) {
            const msg = err instanceof ApiError ? err.message : 'Could not save. Try again.';
            setSaveError(msg);
        } finally {
            setSaving(false);
        }
    }

    async function handleDelete(): Promise<void> {
        setDeleteError(null);
        setDeleting(true);
        try {
            const res = await api.delete<DeleteResponse>('/users/me', { confirm: 'DELETE' });
            // DB rows and Firebase user are gone. Clear local state and bounce.
            console.info('[profile] deleted rows:', res.deletedRows);
            queryClient.clear();
            await signOut().catch(() => {
                // Firebase user may already be gone — that's fine.
            });
            navigate('/', { replace: true });
        } catch (err) {
            const msg =
                err instanceof ApiError
                    ? err.message
                    : 'Could not delete account. Try signing in again and retrying.';
            setDeleteError(msg);
            setDeleting(false);
            setConfirmingDelete(false);
        }
    }

    return (
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-12 space-y-8">
            <header className="space-y-1">
                <h1 className="text-3xl font-semibold tracking-tight">Profile</h1>
                <p className="text-sm text-muted-foreground">
                    Manage your account and how your name appears on certificates.
                </p>
            </header>

            <Card>
                <CardHeader>
                    <CardTitle>Your account</CardTitle>
                    <CardDescription>
                        Email changes are handled by your sign-in provider.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="flex items-center gap-4">
                        <Avatar className="h-16 w-16">
                            {user.photoUrl ? <AvatarImage src={user.photoUrl} alt="" /> : null}
                            <AvatarFallback>
                                {initials(user.displayName ?? user.email)}
                            </AvatarFallback>
                        </Avatar>
                        <div className="space-y-1">
                            <p className="font-medium">{user.displayName ?? 'No name set'}</p>
                            <p className="text-sm text-muted-foreground">{user.email}</p>
                            <p className="text-xs text-muted-foreground">
                                Member since {formatDate(user.createdAt)}
                            </p>
                        </div>
                    </div>

                    <form onSubmit={handleSave} className="space-y-4 max-w-sm">
                        <div className="space-y-2">
                            <Label htmlFor="displayName">Display name</Label>
                            <Input
                                id="displayName"
                                value={displayName}
                                onChange={(e) => setDisplayName(e.target.value)}
                                maxLength={80}
                                required
                                disabled={saving}
                            />
                            <p className="text-xs text-muted-foreground">
                                This appears on your certificates.
                            </p>
                        </div>

                        {saveError ? (
                            <p className="text-sm text-destructive" role="alert">
                                {saveError}
                            </p>
                        ) : null}
                        {saveMessage ? (
                            <p className="text-sm text-muted-foreground" role="status">
                                {saveMessage}
                            </p>
                        ) : null}

                        <Button type="submit" disabled={saving || !displayName.trim()}>
                            {saving ? 'Saving…' : 'Save changes'}
                        </Button>
                    </form>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Verification</CardTitle>
                    <CardDescription>
                        Verification unlocks submitting, AI help, and certificates.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <p className="text-sm">
                        Email status:{' '}
                        {firebaseUser?.emailVerified ? (
                            <span className="font-medium">Verified</span>
                        ) : (
                            <span className="text-destructive font-medium">Not verified</span>
                        )}
                    </p>
                    {!firebaseUser?.emailVerified ? (
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => navigate('/verify-email')}
                        >
                            Verify email
                        </Button>
                    ) : null}
                </CardContent>
            </Card>

            <Card className="border-destructive/40">
                <CardHeader>
                    <CardTitle className="text-destructive">Danger zone</CardTitle>
                    <CardDescription>
                        Deleting your account is permanent and immediate.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
                        <li>Your profile and email are erased from our database.</li>
                        <li>All your submissions, progress, XP, and streaks are deleted.</li>
                        <li>
                            Any certificates you&apos;ve earned will stop verifying. The public
                            verification URL will return &quot;not found&quot;.
                        </li>
                        <li>This cannot be undone.</li>
                    </ul>

                    {deleteError ? (
                        <p className="text-sm text-destructive" role="alert">
                            {deleteError}
                        </p>
                    ) : null}

                    {!confirmingDelete ? (
                        <Button
                            variant="destructive"
                            onClick={() => setConfirmingDelete(true)}
                            disabled={deleting}
                        >
                            Delete account
                        </Button>
                    ) : (
                        <div className="rounded-md border border-destructive/50 bg-destructive/5 p-4 space-y-3">
                            <p className="text-sm font-medium text-destructive">
                                Are you sure? This cannot be undone.
                            </p>
                            <div className="flex flex-wrap gap-2">
                                <Button
                                    variant="destructive"
                                    onClick={() => void handleDelete()}
                                    disabled={deleting}
                                >
                                    {deleting ? 'Deleting…' : 'Yes, delete everything'}
                                </Button>
                                <Button
                                    variant="outline"
                                    onClick={() => setConfirmingDelete(false)}
                                    disabled={deleting}
                                >
                                    Cancel
                                </Button>
                            </div>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
