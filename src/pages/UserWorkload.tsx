import { useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useUserProfileData } from '../hooks/useUserProfileData';
import Toast from '../components/task-detail/Toast';
import { isDueDateOverdue } from '../utils';
import StatCard from '../components/dashboard/StatCard';
import { AlertCircle, CheckCircle, Clock, FolderOpen, User, Users, CheckSquare } from 'lucide-react';
import styles from '../styles/UserWorkload.module.css';
import boardStyles from '../styles/Board.module.css';
import PageLoader from '../components/common/PageLoader';
import BackButton from '../components/common/BackButton';

export default function UserWorkload() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const {
        isLoading,
        error,
        toast,
        setToast,
        userProfile,
        userTeams,
        userTasks,
        loadProfile
    } = useUserProfileData(id);

    const metrics = useMemo(() => {
        if (!userTasks) return { total: 0, done: 0, overdue: 0 };
        return {
            total: userTasks.length,
            done: userTasks.filter(t => t.status === 'done').length,
            overdue: userTasks.filter(t => isDueDateOverdue(t.due_date, t.status)).length
        };
    }, [userTasks]);

    if (isLoading) return <PageLoader message="Fetching user details..." />;

    if (error) {
        return (
            <div style={{ padding: '2rem' }}>
                <div className="empty-state">
                    <AlertCircle size={48} color="var(--color-danger)" style={{ marginBottom: '16px' }} />
                    <h2 style={{ marginBottom: '8px', color: 'var(--color-danger)' }}>Error Loading Profile</h2>
                    <p style={{ color: 'var(--color-gray)', marginBottom: '24px' }}>{error}</p>
                    <button onClick={loadProfile} className="btn btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                        Retry
                    </button>
                </div>
            </div>
        );
    }

    if (!userProfile) return null;

    return (
        <div className={`${styles.container} animate-fade-up`}>
            <BackButton />

            {/* Profile Hero Banner */}
            <div className={`${styles.profileHero} animate-fade-up`}>
                <div className={styles.heroCircles} />
                <div className={styles.heroContent}>
                    {userProfile.avatar ? (
                        <img src={userProfile.avatar} alt="Profile Avatar" className={styles.heroAvatar} />
                    ) : (
                        <div className={styles.heroAvatarPlaceholder}>
                            {userProfile.full_name?.substring(0, 2).toUpperCase() || <User size={40} />}
                        </div>
                    )}
                    <div className={styles.heroInfo}>
                        <p className={styles.heroGreeting}>User Overview</p>
                        <h1 className={styles.heroName}>{userProfile.full_name || 'Anonymous User'}</h1>
                        <div className={styles.heroMeta}>
                            <span>{userProfile.email}</span>
                            <span className={styles.heroDivider}>·</span>
                            <span className={styles.heroRole}>{userProfile.role}</span>
                        </div>
                    </div>
                </div>
                <div className={styles.heroStatsPill}>
                    <div className={styles.heroPillItem}>
                        <span className={styles.heroPillVal}>{userTeams.length}</span>
                        <span className={styles.heroPillLabel}>Teams</span>
                    </div>
                </div>
            </div>

            {/* Metrics Matrix */}
            <div className={`${styles.metricsGrid} animate-fade-up delay-1`}>
                <StatCard icon={CheckSquare} value={metrics.total} label="Assigned Tasks" variant="purple" delay={100} />
                <StatCard icon={CheckCircle} value={metrics.done} label="Completed" variant="green" delay={200} />
                <StatCard icon={AlertCircle} value={metrics.overdue} label="Overdue" variant="coral" delay={300} />
            </div>

            {/* Split Layout: Teams vs Tasks */}
            <div className={styles.splitLayout}>
                {/* My Teams */}
                <div className="delay-3">
                    <h3 className={styles.sectionTitle}>
                        <Users size={18} /> Teams Presence
                    </h3>
                    {userTeams.length === 0 ? (
                        <p style={{ color: 'var(--color-text-secondary)', fontSize: '14px' }}>No active team memberships.</p>
                    ) : (
                        <div className={styles.teamList}>
                            {userTeams.map(ts => (
                                <div key={ts.team_id} className={styles.teamCard}>
                                    <span style={{ fontWeight: 600 }}>{ts.teams?.name || 'Unknown Team'}</span>
                                    <span className={styles.teamRole} style={{ background: ts.team_role === 'leader' ? '#fef3c7' : '#f1f5f9', color: ts.team_role === 'leader' ? '#b45309' : '#475569' }}>
                                        {ts.team_role}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Assigned Tasks */}
                <div className="delay-4">
                    <h3 className={styles.sectionTitle}>
                        <FolderOpen size={18} /> Current Workload
                    </h3>
                    {userTasks.length === 0 ? (
                        <div className="empty-state" style={{ padding: '2rem', background: 'var(--card-glass)', borderRadius: 'var(--radius-lg)' }}>
                            <p style={{ color: 'var(--color-text-secondary)' }}>No tasks currently assigned to this user.</p>
                        </div>
                    ) : (
                        <div className={styles.taskList}>
                            {userTasks.map(task => (
                                <div key={task.id} className={styles.taskItem} onClick={() => navigate(`/tasks/${task.id}`)}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                        <div>
                                            <div className={boardStyles.taskTitle}>{task.title}</div>
                                            <div className={boardStyles.taskProject} style={{ marginTop: '8px', fontSize: '11px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                <FolderOpen size={12} /> {task.projects?.name || 'Project'}
                                            </div>
                                        </div>
                                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px' }}>
                                            <span className={styles.taskStatus}>
                                                {task.status.replace('-', ' ')}
                                            </span>
                                            {task.due_date && (
                                                <div className={isDueDateOverdue(task.due_date, task.status) ? boardStyles.taskDueDateOverdue : boardStyles.taskDueDate} style={{ fontSize: '11px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                    {isDueDateOverdue(task.due_date, task.status) ? <AlertCircle size={12} /> : <Clock size={12} />}
                                                    {new Date(task.due_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        </div>
    );
}
