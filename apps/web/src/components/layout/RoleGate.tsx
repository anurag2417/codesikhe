import type { ReactNode } from 'react';
import type { Role } from '@/store/authStore';
import { useHasRole } from '@/hooks/useRole';

interface Props {
    roles: Role[];
    children: ReactNode;
    fallback?: ReactNode;
}

/**
 * Renders children only when the current user has one of the given roles.
 * Useful for hiding individual buttons or sections.
 *
 * NOTE: hiding UI is never protection. The API enforces roles on the
 * backend. This is only for UX.
 */
export function RoleGate({ roles, children, fallback = null }: Props) {
    const allowed = useHasRole(...roles);
    return <>{allowed ? children : fallback}</>;
}
