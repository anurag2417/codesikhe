import type { Role } from '@/store/authStore';
import { useCurrentUser } from './useAuth';

/**
 * Returns true if the current user has one of the given roles.
 * Returns false if not authenticated.
 */
export function useHasRole(...roles: Role[]): boolean {
    const user = useCurrentUser();
    if (!user) return false;
    return roles.includes(user.role);
}

export function useIsAdmin(): boolean {
    return useHasRole('EDITOR', 'SUPPORT', 'OWNER');
}

export function useIsOwner(): boolean {
    return useHasRole('OWNER');
}

export function useRole(): Role | null {
    return useCurrentUser()?.role ?? null;
}
