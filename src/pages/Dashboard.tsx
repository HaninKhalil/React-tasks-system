import { useAuthContext } from '../context/AuthContext';
import StudentDashboard from '../components/dashboard/StudentDashboard';
import LeaderDashboard from '../components/dashboard/LeaderDashboard';
import InstructorDashboard from '../components/dashboard/InstructorDashboard';
import { Navigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { fetchLeaderTeams } from '../services/leaderDashboardService';

export default function Dashboard() {
    const { user, isLeaderOfAny, loading } = useAuthContext();
    const [hasRunningLeaderProjects, setHasRunningLeaderProjects] = useState(false);
    const [checkingLeaderProjects, setCheckingLeaderProjects] = useState(true);

    useEffect(() => {
        let cancelled = false;

        async function checkLeaderProjects() {
            if (!user || user.role !== 'student' || !isLeaderOfAny) {
                if (!cancelled) {
                    setHasRunningLeaderProjects(false);
                    setCheckingLeaderProjects(false);
                }
                return;
            }

            setCheckingLeaderProjects(true);
            const teamsRes = await fetchLeaderTeams(user.id);

            if (!cancelled) {
                setHasRunningLeaderProjects((teamsRes.data ?? []).length > 0);
                setCheckingLeaderProjects(false);
            }
        }

        void checkLeaderProjects();
        return () => { cancelled = true; };
    }, [user, isLeaderOfAny]);

    if (loading || !user || checkingLeaderProjects) return null;

    if (user.role === 'instructor') return <InstructorDashboard user={user} />;
    if (hasRunningLeaderProjects) return <LeaderDashboard user={user} />;
    if (user.role === 'admin')      return <Navigate to="/admin/users" replace />;

    return <StudentDashboard user={user} />;
}
