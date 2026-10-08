import { useAuthStore } from '@/store/authStore';

/**
 * Read-only selectors. Use these in components instead of reading the
 * store directly, so we can rename internals without churn.
 */

export function useAuth() {
    const status = useAuthStore((s) => s.status);
    const user = useAuthStore((s) => s.user);
    const firebaseUser = useAuthStore((s) => s.firebaseUser);
    const syncError = useAuthStore((s) => s.syncError);

    return {
        status,
        user,
        firebaseUser,
        syncError,
        isAuthenticated: status === 'authenticated' && user !== null,
        isLoading: status === 'loading' || status === 'idle',
    };
}

export function useCurrentUser() {
    return useAuthStore((s) => s.user);
}

export function useIsAuthenticated(): boolean {
    const status = useAuthStore((s) => s.status);
    const user = useAuthStore((s) => s.user);
    return status === 'authenticated' && user !== null;
}
