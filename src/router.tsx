import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom';
import MainLayout from './components/layout/MainLayout';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import RequestAccount from './pages/RequestAccount';
import Dashboard from './pages/Dashboard';
import Board from './pages/Board';
import TeamManagement from './pages/TeamManagement';
import Profile from './pages/Profile';
import ProjectDetail from './pages/ProjectDetail';
import TaskDetail from './pages/TaskDetail';
import EditTask from './pages/EditTask';
import Projects from './pages/Projects';
import CreateProject from './pages/CreateProject';
import CreateTask from './pages/CreateTask';
import AdminUsers from './pages/AdminUsers';
import AdminRequests from './pages/AdminRequests';
import InstructorManagement from './pages/InstructorManagement';
import UserWorkload from './pages/UserWorkload';

const router = createBrowserRouter([
    { path: '/', element: <Navigate to="/dashboard" replace /> },
    { path: '/login', element: <Login /> },
    { path: '/forgot-password', element: <ForgotPassword /> },
    { path: '/reset-password', element: <ResetPassword /> },
    { path: '/request-account', element: <RequestAccount /> },

    {
        element: (
            <ProtectedRoute>
                <MainLayout />
            </ProtectedRoute>
        ),
        children: [
            { path: '/dashboard', element: <Dashboard /> },
            { path: '/projects', element: <Projects /> },
            { path: '/projects/new', element: <CreateProject /> },
            { path: '/projects/:id', element: <ProjectDetail /> },
            { path: '/tasks/new', element: <CreateTask /> },
            { path: '/tasks/:id', element: <TaskDetail /> },
            { path: '/tasks/:id/edit', element: <EditTask /> },
            { path: '/board', element: <Board /> },
            { path: '/teams', element: <TeamManagement /> },
            { path: '/profile', element: <Profile /> },
            { path: '/workload/:id', element: <UserWorkload /> },
            { path: '/instructor/overview', element: <InstructorManagement /> },
            { path: '/admin/users', element: (<ProtectedRoute adminOnly> <AdminUsers /> </ProtectedRoute>) },
            { path: '/admin/requests', element: (<ProtectedRoute adminOnly><AdminRequests /> </ProtectedRoute>) },
        ],
    },

    { path: '*', element: <Navigate to="/dashboard" replace /> },
]);

export default function Router() {
    return <RouterProvider router={router} />;
}