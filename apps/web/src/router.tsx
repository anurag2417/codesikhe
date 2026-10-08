import { lazy, Suspense, type ReactNode } from 'react';
import { createBrowserRouter, type RouteObject } from 'react-router-dom';
import { AppShell } from '@/components/layout/AppShell';
import { ProtectedRoute } from '@/components/layout/ProtectedRoute';
import { AdminRoute } from '@/components/layout/AdminRoute';
import { ErrorBoundary } from '@/components/layout/ErrorBoundary';

// Public
const LandingPage = lazy(() => import('@/pages/public/LandingPage'));
const PlaygroundPage = lazy(() => import('@/pages/public/PlaygroundPage'));
const RoadmapsPage = lazy(() => import('@/pages/public/RoadmapsPage'));
const RoadmapDetailPage = lazy(() => import('@/pages/public/RoadmapDetailPage'));
const CourseDetailPage = lazy(() => import('@/pages/public/CourseDetailPage'));
const TermsPage = lazy(() => import('@/pages/public/TermsPage'));
const PrivacyPage = lazy(() => import('@/pages/public/PrivacyPage'));
const NotFoundPage = lazy(() => import('@/pages/public/NotFoundPage'));

// Auth
const LoginPage = lazy(() => import('@/pages/auth/LoginPage'));
const RegisterPage = lazy(() => import('@/pages/auth/RegisterPage'));
const ForgotPasswordPage = lazy(() => import('@/pages/auth/ForgotPasswordPage'));
const VerifyEmailPage = lazy(() => import('@/pages/auth/VerifyEmailPage'));

// Learner
const ProfilePage = lazy(() => import('@/pages/learner/ProfilePage'));
const DashboardPage = lazy(() => import('@/pages/learner/DashboardPage'));
const MyCoursesPage = lazy(() => import('@/pages/learner/MyCoursesPage'));
const ItemPage = lazy(() => import('@/pages/learner/ItemPage'));
const ProblemBankPage = lazy(() => import('@/pages/learner/ProblemBankPage'));
const ProblemPage = lazy(() => import('@/pages/learner/ProblemPage'));
const SubmissionsPage = lazy(() => import('@/pages/learner/SubmissionsPage'));
const BookmarksPage = lazy(() => import('@/pages/learner/BookmarksPage'));

// Admin
const AdminDashboardPage = lazy(() => import('@/pages/admin/AdminDashboardPage'));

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
            { path: 'problems', element: withSuspense(<ProblemBankPage />) },
            { path: 'problems/:code', element: withSuspense(<ProblemPage />) },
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
                    { path: 'submissions', element: withSuspense(<SubmissionsPage />) },
                    { path: 'bookmarks', element: withSuspense(<BookmarksPage />) },
                ],
            },

            // Admin (lazy-loaded chunk)
            {
                path: 'admin',
                element: <AdminRoute />,
                children: [{ index: true, element: withSuspense(<AdminDashboardPage />) }],
            },

            // Catch-all
            { path: '*', element: withSuspense(<NotFoundPage />) },
        ],
    },
];

export const router = createBrowserRouter(routes);
