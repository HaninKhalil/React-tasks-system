import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import MainLayout from './components/layout/MainLayout';
import ProtectedRoute from './components/ProtectedRoute';
import PageLoader from './components/common/PageLoader';

const Login = lazy(() => import('./pages/Login'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'));
const ResetPassword = lazy(() => import('./pages/ResetPassword'));
const RequestAccount = lazy(() => import('./pages/RequestAccount'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Board = lazy(() => import('./pages/Board'));
const TeamManagement = lazy(() => import('./pages/TeamManagement'));
const Profile = lazy(() => import('./pages/Profile'));
const ProjectDetail = lazy(() => import('./pages/ProjectDetail'));
const TaskDetail = lazy(() => import('./pages/TaskDetail'));
const EditTask = lazy(() => import('./pages/EditTask'));
const Projects = lazy(() => import('./pages/Projects'));
const CreateProject = lazy(() => import('./pages/CreateProject'));
const CreateTask = lazy(() => import('./pages/CreateTask'));
const AdminUsers = lazy(() => import('./pages/AdminUsers'));
const AdminRequests = lazy(() => import('./pages/AdminRequests'));
const InstructorManagement = lazy(() => import('./pages/InstructorManagement'));
const UserWorkload = lazy(() => import('./pages/UserWorkload'));

function Lazy({ children }: { children: React.ReactNode }) {
    return <Suspense fallback={<PageLoader />}>{children}</Suspense>;
}

const router = createBrowserRouter([
    { path: '/', element: <Navigate to="/dashboard" replace /> },
    { path: '/login', element: <Lazy><Login /></Lazy> },
    { path: '/forgot-password', element: <Lazy><ForgotPassword /></Lazy> },
    { path: '/reset-password', element: <Lazy><ResetPassword /></Lazy> },
    { path: '/request-account', element: <Lazy><RequestAccount /></Lazy> },
    {
        element: (
            <ProtectedRoute>
                <MainLayout />
            </ProtectedRoute>
        ),
        children: [
            { path: '/dashboard', element: <Lazy><Dashboard /></Lazy> },
            { path: '/projects', element: <Lazy><Projects /></Lazy> },
            { path: '/projects/new', element: <Lazy><CreateProject /></Lazy> },
            { path: '/projects/:id', element: <Lazy><ProjectDetail /></Lazy> },
            { path: '/tasks/new', element: <Lazy><CreateTask /></Lazy> },
            { path: '/tasks/:id', element: <Lazy><TaskDetail /></Lazy> },
            { path: '/tasks/:id/edit', element: <Lazy><EditTask /></Lazy> },
            { path: '/board', element: <Lazy><Board /></Lazy> },
            { path: '/teams', element: <Lazy><TeamManagement /></Lazy> },
            { path: '/profile', element: <Lazy><Profile /></Lazy> },
            { path: '/workload/:id', element: <Lazy><UserWorkload /></Lazy> },
            { path: '/instructor/overview', element: <Lazy><InstructorManagement /></Lazy> },
            { path: '/admin/users', element: <ProtectedRoute adminOnly><Lazy><AdminUsers /></Lazy></ProtectedRoute> },
            { path: '/admin/requests', element: <ProtectedRoute adminOnly><Lazy><AdminRequests /></Lazy></ProtectedRoute> },],
    },

    { path: '*', element: <Navigate to="/dashboard" replace /> },
]);

export default function Router() {
    return <RouterProvider router={router} />;
}