import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Bell, FolderOpen, Users, User, TrendingUp
} from 'lucide-react';
import type { AppUser } from '../../types/auth';
import { useInstructorDashboard } from '../../hooks/useInstructorDashboard';
import GreetingBanner from './GreetingBanner';
import StatCard from './StatCard';
import ProjectProgress from './ProjectProgress';
import NotificationList from './NotificationList';
import UserChip from './UserChip';
import { getInitials } from '../../utils/taskUtils';
import styles from '../../styles/InstructorDashboard.module.css';
import { useClickOutside } from '../../hooks/useClickOutside';
import { useScrollReveal } from '../../hooks/useScrollReveal';
import PageLoader from '../common/PageLoader';

interface Props { user: AppUser; }

declare var Chart: any;

export default function InstructorDashboard({ user }: Props) {
    const navigate = useNavigate();
    const chartRef = useRef<HTMLCanvasElement>(null);
    const chartInst = useRef<any>(null);

    const {
        projects, allProjects, teams, students, memberActivity,
        notifications, unreadCount,
        doneTasks, inProgTasks, todoTasks, avgCompletion,
        loading, error,
        readNotification, readAll,
    } = useInstructorDashboard(user.id);

    const [avatarUrl, setAvatarUrl] = useState(user.avatar);
    const [showNotifs, setShowNotifs] = useState(false);

    const updatedUser = { ...user, avatar: avatarUrl };
    const notifRef = useClickOutside<HTMLDivElement>(() => setShowNotifs(false), showNotifs);
    const tableRef = useScrollReveal();

    useEffect(() => {
        if (loading) return;
        if (!chartRef.current) return;
        if (typeof Chart === 'undefined') return;

        if (chartInst.current) chartInst.current.destroy();

        chartInst.current = new Chart(chartRef.current, {
            type: 'doughnut',
            data: {
                datasets: [{
                    data: [doneTasks || 1, inProgTasks, todoTasks],
                    backgroundColor: ['#4F6AF5', '#F59E0B', '#B8C5FD'],
                    borderWidth: 0,
                    hoverOffset: 4,
                }],
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: '72%',
                plugins: { legend: { display: false }, tooltip: { enabled: false } },
            },
        });

        return () => { chartInst.current?.destroy(); };
    }, [loading, doneTasks, inProgTasks, todoTasks]);

    if (loading) return <PageLoader message="Organizing your dashboard..." />;
    if (error) return <div className={styles.error}>{error}</div>;

    return (
        <div className={styles.page}>

            <div className="animate-fade-in" style={{ position: 'relative', zIndex: 100 }}>
                <div className={styles.topbar}>
                    <div>
                        <p className={styles.topbarDate}>
                            {new Date().toLocaleDateString('en-US', {
                                weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
                            })}
                        </p>
                    </div>
                    <div className={styles.topbarRight} style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <div className={styles.notifWrap} ref={notifRef}>
                            <button className={styles.notifBtn} onClick={() => setShowNotifs(v => !v)}>
                                <Bell size={18} />
                                {unreadCount > 0 && <span className={styles.badge}>{unreadCount}</span>}
                            </button>
                            {showNotifs && (
                                <div className={styles.notifDropdown}>
                                    <NotificationList
                                        notifications={notifications}
                                        onRead={readNotification}
                                        onReadAll={readAll}
                                    />
                                </div>
                            )}
                        </div>
                        <UserChip user={updatedUser} onAvatarUpdate={setAvatarUrl} />
                    </div>
                </div>
            </div>

            <div className="animate-fade-up delay-1">
                <GreetingBanner
                    name={user.full_name}
                    statValue={allProjects.length}
                    statLabel="Active projects"
                    subMessage={
                        <>
                            Managing <strong>{teams.length} team{teams.length !== 1 ? 's' : ''}</strong> across{' '}
                            <strong>{allProjects.length} project{allProjects.length !== 1 ? 's' : ''}</strong>.
                            {doneTasks + inProgTasks + todoTasks > 0
                                ? <> Tracking <strong>{doneTasks + inProgTasks + todoTasks} tasks</strong> in total.</>
                                : ' No tasks created yet.'
                            }
                        </>
                    }
                />
            </div>

            {/* Stats */}
            <div className="animate-fade-up delay-2">
                <div className={styles.statsRow}>
                    <StatCard icon={FolderOpen} value={allProjects.length} label="Active projects" variant="purple" delay={250} />
                    <StatCard icon={Users} value={teams.length} label="Teams" variant="blue" delay={300} />
                    <StatCard icon={User} value={students.length} label="Students" variant="coral" delay={400} />
                    <StatCard icon={TrendingUp} value={`${avgCompletion}%`} label="Avg completion" variant="green" delay={600} />
                </div>
            </div>

            {/* Main grid */}
            <div className="animate-fade-up delay-3">
                <div className={styles.mainGrid}>
                    <div className={styles.card} style={{ display: 'flex', flexDirection: 'column' }}>
                        <div className={styles.cardHeader}>
                            <span className={styles.cardTitle}>All projects progress</span>
                            <button className={styles.cardLink} onClick={() => navigate('/projects')}>View all</button>
                        </div>
                        <div className={styles.cardBody} style={{ flex: 1, overflowY: 'auto' }}>
                            <ProjectProgress projects={projects} />
                        </div>
                    </div>

                    <div className={styles.card} style={{ display: 'flex', flexDirection: 'column' }}>
                        <div className={styles.cardHeader}>
                            <span className={styles.cardTitle}>Task completion overview</span>
                            <span style={{ fontSize: 11, color: 'var(--color-text-secondary)' }}>
                                {doneTasks + inProgTasks + todoTasks} tasks total
                            </span>
                        </div>
                        <div className={styles.chartWrap} style={{ flex: 1, justifyContent: 'center' }}>
                            <div className={styles.donutWrap}>
                                <canvas ref={chartRef} />
                                <div className={styles.donutCenter}>
                                    <span className={styles.donutPct}>{avgCompletion}%</span>
                                    <span className={styles.donutLabel}>completed</span>
                                </div>
                            </div>
                            <div className={styles.chartLegend}>
                                {[
                                    { color: '#4F6AF5', label: 'Done', val: doneTasks },
                                    { color: '#F59E0B', label: 'In progress', val: inProgTasks },
                                    { color: '#B8C5FD', label: 'Todo', val: todoTasks },
                                ].map(item => (
                                    <div key={item.label} className={styles.legendRow}>
                                        <div className={styles.legendLeft}>
                                            <span className={styles.legendDot} style={{ background: item.color }} />
                                            <span>{item.label}</span>
                                        </div>
                                        <span className={styles.legendVal}>{item.val} tasks</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Member activity — scroll reveal */}
            <div ref={tableRef} className={styles.card}>
                <div className={styles.cardHeader}>
                    <span className={styles.cardTitle}>Per-team member activity</span>
                </div>
                <table className={styles.table}>
                    <thead>
                        <tr>
                            <th>Team · Member</th>
                            <th>Todo</th>
                            <th>In progress</th>
                            <th>Done</th>
                        </tr>
                    </thead>
                    <tbody>
                        {memberActivity.map((m, i) => (
                            <tr key={`${m.id}-${i}`}>
                                <td>
                                    <div className={styles.memberCell}>
                                        <div className={styles.memberAv}>
                                            {m.avatar
                                                ? <img src={m.avatar} alt="" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
                                                : getInitials(m.full_name)}
                                        </div>
                                        <span>
                                            <strong className={styles.teamTag}>{m.team_name}</strong>
                                            {' · '}{m.full_name ?? 'Unknown'}
                                        </span>
                                    </div>
                                </td>
                                <td><span className={`${styles.pill} ${styles.pillTodo}`}>{m.todo}</span></td>
                                <td><span className={`${styles.pill} ${styles.pillProg}`}>{m.in_progress}</span></td>
                                <td><span className={`${styles.pill} ${styles.pillDone}`}>{m.done}</span></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

        </div>
    );
}