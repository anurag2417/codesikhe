import { lazy, Suspense, type ReactNode } from 'react';
import { createBrowserRouter, Navigate, type RouteObject } from 'react-router-dom';
import { AppShell } from '@/components/layout/AppShell';
import { ProtectedRoute } from '@/components/layout/ProtectedRoute';
import { AdminRoute } from '@/components/layout/AdminRoute';
import { ErrorBoundary } from '@/components/layout/ErrorBoundary';

// Public
const LandingPage = lazy(() => import('@/pages/public/LandingPage'));
const PlaygroundPage = lazy(() => import('@/pages/public/PlaygroundPage'));
const TermsPage = lazy(() => import('@/pages/public/TermsPage'));
const PrivacyPage = lazy(() => import('@/pages/public/PrivacyPage'));
const NotFoundPage = lazy(() => import('@/pages/public/NotFoundPage'));
const RoadmapsPage = lazy(() => import('@/pages/public/RoadmapsPage'));
const RoadmapDetailPage = lazy(() => import('@/pages/public/RoadmapDetailPage'));
const CourseDetailPage = lazy(() => import('@/pages/public/CourseDetailPage'));

// Auth
const LoginPage = lazy(() => import('@/pages/auth/LoginPage'));
const RegisterPage = lazy(() => import('@/pages/auth/RegisterPage'));
const ForgotPasswordPage = lazy(() => import('@/pages/auth/ForgotPasswordPage'));
const VerifyEmailPage = lazy(() => import('@/pages/auth/VerifyEmailPage'));

// Learner
const ProfilePage = lazy(() => import('@/pages/learner/ProfilePage'));
const MyCoursesPage = lazy(() => import('@/pages/learner/MyCoursesPage'));
const DashboardPage = lazy(() => import('@/pages/learner/DashboardPage'));
const ItemPage = lazy(() => import('@/pages/learner/ItemPage'));


/**
 * A simple 404 fallback used inside Suspense. Routes should feel instant;
 * this avoids a layout shift for pages that haven't loaded their chunk yet.
 */
function RouteFallback(): ReactNode {
    return (
        <div className="min-h-[40vh] flex items-center justify-center">
            <div className="text-sm text-muted-foreground">Loading…</div>
        </div>
    );
}

function withSuspense(node: ReactNode): ReactNode {
    return <Suspense fallback={<RouteFallback />}>{node}</Suspense>;
}

const routes: RouteObject[] = [
    {
        path: '/',
        element: <AppShell />,
        errorElement: <ErrorBoundary />,
        children: [
            // Public
            { index: true, element: withSuspense(<LandingPage />) },
            { path: 'playground', element: withSuspense(<PlaygroundPage />) },
            { path: 'roadmaps', element: withSuspense(<RoadmapsPage />) },
            { path: 'roadmaps/:slug', element: withSuspense(<RoadmapDetailPage />) },
            { path: 'courses/:slug', element: withSuspense(<CourseDetailPage />) },
            { path: 'terms', element: withSuspense(<TermsPage />) },
            { path: 'privacy', element: withSuspense(<PrivacyPage />) },

            // Auth pages (still inside the shell so users see the navbar)
            { path: 'login', element: withSuspense(<LoginPage />) },
            { path: 'register', element: withSuspense(<RegisterPage />) },
            { path: 'forgot-password', element: withSuspense(<ForgotPasswordPage />) },
            { path: 'verify-email', element: withSuspense(<VerifyEmailPage />) },

            // Protected learner routes
            {
                element: <ProtectedRoute />,
                children: [
                    { path: 'profile', element: withSuspense(<ProfilePage />) },
                    { path: 'dashboard', element: withSuspense(<DashboardPage />) },
                    { path: 'my-courses', element: withSuspense(<MyCoursesPage />) },
                    { path: 'items/:itemId', element: withSuspense(<ItemPage />) },
                ],
            },

            // Admin (lazy-loaded chunk)
            {
                path: 'admin',
                element: <AdminRoute />,
                children: [
                    {
                        index: true,
                        element: withSuspense(
                            <Placeholder title="Admin" body="Admin panel arrives in Phase 8." />,
                        ),
                    },
                ],
            },

            // Catch-all
            { path: '*', element: withSuspense(<NotFoundPage />) },
        ],
    },
];

/**
 * Placeholder used until later phases fill in real pages. Keeps links
 * functional from day one.
 */
function Placeholder({ title, body }: { title: string; body: string }) {
    return (
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-16">
            <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
            <p className="text-sm text-muted-foreground mt-2">{body}</p>
        </div>
    );
}

// Some public placeholder routes we don't build yet but the Navbar links to.
// They redirect to / so nothing 404s.
const redirectOnly: RouteObject[] = [
    { path: '/problems', element: <Navigate to="/" replace /> },
];

export const router = createBrowserRouter([...routes, ...redirectOnly]);
