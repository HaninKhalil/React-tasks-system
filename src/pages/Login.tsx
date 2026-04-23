import BrandPanel from '../components/auth/BrandPanel';
import AuthCard from '../components/auth/AuthCard';
import LoginForm from '../components/auth/LoginForm';
import styles from '../styles/Login.module.css';
import { useAuthContext } from '../context/AuthContext';
import { Navigate } from 'react-router-dom';

export default function Login() {
    const { user, loading } = useAuthContext();

    if (loading) return null;
    if (user) return <Navigate to="/dashboard" replace />;
    return (
        <div className={styles.page}>
            <BrandPanel illustration='/illustrations/illu_teamwork.svg' />
            <AuthCard title="Welcome back" subtitle="Sign in to your workspace">
                <LoginForm />
            </AuthCard>
        </div>
    );
}