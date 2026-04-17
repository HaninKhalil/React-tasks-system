import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Bell, FolderOpen, Users, User, TrendingUp, Download
} from 'lucide-react';
import { downloadProjectsCSV } from '../../services/exportService';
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
import { useScrollReveal } from '../../hooks/Usescrollreveal';

interface Props { user: AppUser; }

declare var Chart: any;

export default function InstructorDashboard({ user }: Props) {
    const navigate = useNavigate();
    const chartRef = useRef<HTMLCanvasElement>(null);
    const chartInst = useRef<any>(null);

    const {
        projects, teams, students, memberActivity, pendingRequests,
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

    if (loading) return <div className={styles.loadingWrap}><div className={styles.spinner} /></div>;
    if (error) return <div className={styles.error}>{error}</div>;

    return (
        <div className={styles.page}>

            <div className="animate-fade-in">
                <div className={styles.topbar}>
                    <div>
                        <p className={styles.topbarDate}>
                            {new Date().toLocaleDateString('en-US', {
                                weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
                            })}
                        </p>
                    </div>
                    <div className={styles.topbarRight} style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <button
                            onClick={() => {
                                const exportData: any = projects.map(p => {
                                    const team = teams.find(t => t.id === p.team_id);
                                    
                                    // Handle teams as either a single object or an array
                                    const joinedName = Array.isArray(p.teams) 
                                        ? p.teams[0]?.name 
                                        : (p.teams as any)?.name;

                                    const teamName = joinedName || team?.name || p.team_id;
                                    
                                    // Deep Debug check (now including type info)
                                    console.log(`Export Debug - Project: ${p.name}`, JSON.stringify({
                                        project_id: p.id,
                                        team_id: p.team_id,
                                        joined_teams_raw: p.teams,
                                        is_array: Array.isArray(p.teams),
                                        extracted_name: joinedName,
                                        found_team_manual: team,
                                        final_team_name: teamName
                                    }, null, 2));

                                    const members = memberActivity
                                        .filter((m: any) => m.team_id && p.team_id && m.team_id === p.team_id)
                                        .map((m: any) => ({ 
                                            full_name: m.full_name, 
                                            email: m.email 
                                        }));
                                    return {
                                        id: p.id,
                                        name: (p.name || '').trim(),
                                        teamName: teamName,
                                        totalTasks: p.tasks?.length || 0,
                                        completedTasks: (p.tasks || []).filter((t: any) => t.status === 'done').length,
                                        inProgressTasks: (p.tasks || []).filter((t: any) => t.status === 'in_progress').length,
                                        todoTasks: (p.tasks || []).filter((t: any) => t.status === 'todo').length,
                                        teamMembers: members,
                                    };
                                });
                                downloadProjectsCSV(exportData);
                            }}
                            className={styles.btnExport}
                        >
                            <Download size={15} />
                            Export to CSV
                        </button>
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
                    statValue={pendingRequests.length}
                    statLabel="Pending requests"
                    subMessage={
                        <>
                            Monitoring <strong>{teams.length} team{teams.length !== 1 ? 's' : ''}</strong> across{' '}
                            <strong>{projects.length} active project{projects.length !== 1 ? 's' : ''}</strong>.
                            {pendingRequests.length > 0
                                ? <> You have <strong>{pendingRequests.length} pending account request{pendingRequests.length !== 1 ? 's' : ''}</strong>.</>
                                : ' Everything is running smoothly.'}
                        </>
                    }
                />
            </div>

            <div className="animate-fade-up delay-2">
                <div className={styles.statsRow}>
                    <StatCard icon={FolderOpen} value={projects.length} label="Active projects" variant="purple" delay={250} />
                    <StatCard icon={Users} value={teams.length} label="Teams" variant="blue" delay={300} />
                    <StatCard icon={User} value={students.length} label="Students" variant="coral" delay={400} />
                    <StatCard icon={TrendingUp} value={`${avgCompletion}%`} label="Avg completion" variant="green" delay={600} />
                </div>
            </div>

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
                                        <div className={styles.memberAv}>{getInitials(m.full_name)}</div>
                                        <span><strong className={styles.teamTag}>{m.team_name}</strong> · {m.full_name ?? 'Unknown'}</span>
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