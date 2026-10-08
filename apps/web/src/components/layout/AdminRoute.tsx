import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useIsAdmin } from '@/hooks/useRole';

/**
 * Requires an admin role (EDITOR, SUPPORT, or OWNER). Redirects
 * unauthenticated users to /login and non-admins to /.
 */
export function AdminRoute() {
    const { isAuthenticated, isLoading } = useAuth();
    const isAdmin = useIsAdmin();

    if (isLoading) {
        return (
            <div className="min-h-[60vh] flex items-center justify-center">
                <div className="text-sm text-muted-foreground">Loading…</div>
            </div>
        );
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    if (!isAdmin) {
        return <Navigate to="/" replace />;
    }

    return <Outlet />;
}
