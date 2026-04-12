import { Navigate } from 'react-router-dom';
import { useAuthContext } from '../context/AuthContext';
import type { UserRole } from '../types/auth';

interface Props {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
  adminOnly?: boolean;
}

export default function ProtectedRoute({ children, adminOnly, allowedRoles }: Props) {
  const { user, loading } = useAuthContext();

  if (loading) return <div className="loading">Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (adminOnly && user.role !== 'admin') return <Navigate to="/dashboard" replace />;
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }
  return <>{children}</>;
}