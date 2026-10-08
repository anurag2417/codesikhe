import { useEffect, useRef } from 'react';
import { RouterProvider } from 'react-router-dom';
import { getRedirectResult, onAuthStateChanged, type User as FirebaseUser } from 'firebase/auth';
import { firebaseAuth } from '@/config/firebase';
import { api, ApiError } from '@/lib/apiClient';
import { useAuthStore, type AppUser } from '@/store/authStore';
import { useTheme } from '@/hooks/useTheme';
import { router } from '@/router';
import { Toaster } from '@/components/ui/sonner';
import { preloadRuntimes } from '@/runtime/runtimeLoader';

interface SessionResponse {
    user: AppUser;
    created: boolean;
    promotedToOwner: boolean;
}

/**
 * Top-level app.
 *
 * Responsibilities:
 *   1. Subscribe to Firebase auth state.
 *   2. On sign-in, sync the user with POST /auth/session.
 *   3. On sign-out, clear the local store.
 *   4. Handle the Google redirect-return flow (popup was blocked).
 *   5. Apply theme.
 *   6. Render the router.
 */
export default function App() {
    useTheme();
    const setFirebaseUser = useAuthStore((s) => s.setFirebaseUser);
    const setAppUser = useAuthStore((s) => s.setAppUser);
    const setStatus = useAuthStore((s) => s.setStatus);
    const setSyncError = useAuthStore((s) => s.setSyncError);

    // Ensure we only kick off one /auth/session call at a time, even if Firebase
    // fires onAuthStateChanged multiple times in quick succession.
    const syncingUidRef = useRef<string | null>(null);

    useEffect(() => {
        // Handle the redirect result once on mount. If the user signed in via
        // the redirect fallback, this resolves. If they signed in via popup,
        // it resolves to null.
        void getRedirectResult(firebaseAuth).catch((err) => {
            console.warn('[auth] redirect result error', err);
        });
    }, []);

    // Preload Python and Ruby runtimes in the background so the first Run
    // feels fast. Runs once per page load.
    useEffect(() => {
        preloadRuntimes();
    }, []);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(firebaseAuth, (fbUser) => {
            setFirebaseUser(fbUser);

            if (!fbUser) {
                setAppUser(null);
                setStatus('unauthenticated');
                setSyncError(null);
                syncingUidRef.current = null;
                return;
            }

            // Avoid duplicate sync requests if Firebase fires the listener twice.
            if (syncingUidRef.current === fbUser.uid) return;
            syncingUidRef.current = fbUser.uid;

            setStatus('loading');
            setSyncError(null);

            void syncSession(fbUser)
                .then((session) => {
                    setAppUser(session.user);
                    setStatus('authenticated');
                })
                .catch((err) => {
                    const message =
                        err instanceof ApiError
                            ? `${err.message} (${err.code})`
                            : err instanceof Error
                              ? err.message
                              : 'Session sync failed';
                    console.error('[auth] session sync failed', err);
                    setSyncError(message);
                    setStatus('unauthenticated');
                    setAppUser(null);
                })
                .finally(() => {
                    syncingUidRef.current = null;
                });
        });

        return () => unsubscribe();
    }, [setAppUser, setFirebaseUser, setStatus, setSyncError]);

    return (
        <>
            <RouterProvider router={router} />
            <Toaster position="bottom-right" richColors />
        </>
    );
}

async function syncSession(fbUser: FirebaseUser): Promise<SessionResponse> {
    return api.post<SessionResponse>(
        '/auth/session',
        {
            displayName: fbUser.displayName ?? undefined,
            photoUrl: fbUser.photoURL ?? undefined,
        },
        // Do NOT use `anonymous: true` — this request still requires the token.
        // The API route uses its own token verification, not the authenticate
        // middleware, because the User row may not exist yet.
    );
}
