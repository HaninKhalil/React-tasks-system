import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import { useAuthContext } from '../context/AuthContext';
import { ArrowLeft, Plus, CheckCircle, Clock, Circle, AlertCircle } from 'lucide-react';
import styles from '../styles/ProjectDetail.module.css';

type TaskStatus = 'todo' | 'in_progress' | 'done';

type ProjectRow = {
  id: string;
  name: string;
  description: string | null;
  team_id: string;
};

type TaskCard = {
  id: string;
  title: string;
  status: TaskStatus;
  assigneeName: string;
  assignee_id: string | null;
  due_date: string | null;
};

type TeamMemberCard = {
  id: string;
  full_name: string | null;
  email: string;
  team_role: string;
};

const STATUS_CFG: Record<TaskStatus, { label: string; color: string; bg: string; border: string; icon: React.ReactNode }> = {
  todo: { label: 'Todo', color: '#6C3EB6', bg: 'rgba(108,62,182,.08)', border: 'rgba(108,62,182,.2)', icon: <Circle size={13} /> },
  in_progress: { label: 'In progress', color: '#92400E', bg: 'rgba(245,158,11,.1)', border: 'rgba(245,158,11,.3)', icon: <Clock size={13} /> },
  done: { label: 'Done', color: '#1a7a52', bg: 'rgba(62,213,152,.1)', border: 'rgba(62,213,152,.3)', icon: <CheckCircle size={13} /> },
};

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function groupByWeek(tasks: TaskCard[]): { label: string; tasks: TaskCard[] }[] {
  const withDate = tasks.filter(t => t.due_date);
  const noDate = tasks.filter(t => !t.due_date);
  const map = new Map<string, TaskCard[]>();

  withDate.forEach(t => {
    const d = new Date(t.due_date!);
    const day = d.getDay();
    const monday = new Date(d);
    monday.setDate(d.getDate() - (day === 0 ? 6 : day - 1));
    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);

    const fmt = (d: Date) => `${d.getDate()} ${MONTHS[d.getMonth()]}`;
    const key = `${monday.getFullYear()}-${String(monday.getMonth()).padStart(2, '0')}-${String(monday.getDate()).padStart(2, '0')}`;
    const label = `${fmt(monday)} – ${fmt(sunday)}`;

    if (!map.has(key)) map.set(key, []);
    map.get(key)!.push({ ...t, _weekLabel: label } as any);
  });

  const sorted = [...map.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([, tasks]) => ({
      label: (tasks[0] as any)._weekLabel,
      tasks,
    }));

  if (noDate.length > 0) sorted.push({ label: 'No due date', tasks: noDate });
  return sorted;
}

function isOverdue(task: TaskCard) {
  if (!task.due_date || task.status === 'done') return false;
  return new Date(task.due_date) < new Date();
}

function getInitials(name: string) {
  return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
}

export default function ProjectDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isLeaderOf, loading: authLoading } = useAuthContext();

  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [project, setProject] = useState<ProjectRow | null>(null);
  const [rawTasks, setRawTasks] = useState<TaskCard[]>([]);
  const [teamMembers, setTeamMembers] = useState<TeamMemberCard[]>([]);
  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(null);

  useEffect(() => {
    if (!id || authLoading) return;
    if (!user) { navigate('/login', { replace: true }); return; }

    let cancelled = false;

    async function loadPage() {
      setLoading(true);
      setErrorMsg('');

      const { data: projectData, error: projectError } = await supabase
        .from('projects')
        .select('id, name, description, team_id')
        .eq('id', id)
        .single();

      if (projectError || !projectData) {
        if (!cancelled) { setErrorMsg('Project not found.'); setLoading(false); }
        return;
      }

      const isInstructor = user!.role === 'instructor';

      if (!isInstructor) {
        const { data: memberRow } = await supabase
          .from('team_members')
          .select('user_id')
          .eq('team_id', projectData.team_id)
          .eq('user_id', user!.id)
          .maybeSingle();

        if (!memberRow) { navigate('/dashboard', { replace: true }); return; }
      }

      const { data: taskRows } = await supabase
        .from('tasks')
        .select('id, title, status, assigned_to, due_date')
        .eq('project_id', id);

      const safeTaskRows = (taskRows ?? []) as any[];
      const assigneeIds = [...new Set(safeTaskRows.map((t: any) => t.assigned_to).filter(Boolean))] as string[];
      const assigneeMap = new Map<string, string>();

      if (assigneeIds.length > 0) {
        const { data: usersData } = await supabase
          .from('users').select('id, full_name, email').in('id', assigneeIds);
        (usersData ?? []).forEach((u: any) => assigneeMap.set(u.id, u.full_name ?? u.email));
      }

      const taskCards: TaskCard[] = safeTaskRows.map((t: any) => ({
        id: t.id,
        title: t.title,
        status: t.status as TaskStatus,
        assigneeName: t.assigned_to ? assigneeMap.get(t.assigned_to) ?? 'Unknown' : 'Unassigned',
        assignee_id: t.assigned_to ?? null,
        due_date: t.due_date ?? null,
      }));

      const isLeaderHere = isLeaderOf(projectData.team_id);
      const visibleTasks = (user!.role === 'instructor' || isLeaderHere)
        ? taskCards
        : taskCards.filter(t => t.assignee_id === user!.id);

      const { data: memberRows } = await supabase
        .from('team_members')
        .select('user_id, team_role, users(id, full_name, email)')
        .eq('team_id', projectData.team_id);

      const memberCards: TeamMemberCard[] = (memberRows ?? []).map((m: any) => ({
        id: m.user_id,
        full_name: m.users?.full_name ?? null,
        email: m.users?.email ?? '',
        team_role: m.team_role,
      }));

      if (!cancelled) {
        setProject(projectData as ProjectRow);
        setRawTasks(taskCards);
        setTeamMembers(memberCards);
        setLoading(false);
      }
    }

    void loadPage();
    return () => { cancelled = true; };
  }, [id, authLoading, user, navigate]);

  const canManage = project ? (isLeaderOf(project.team_id) || user?.role === 'instructor') : false;
  const isLeader = project ? isLeaderOf(project.team_id) : false;

  const tasks = useMemo(() => {
    if (!user) return [];
    if (user.role === 'instructor' || isLeader) return rawTasks;
    return rawTasks.filter(t => t.assignee_id === user.id);
  }, [rawTasks, user, isLeader]);
  const filteredTasks = useMemo(() => {
    if (!selectedMemberId) return tasks;
    return tasks.filter(t => t.assignee_id === selectedMemberId);
  }, [tasks, selectedMemberId]);

  const grouped = useMemo(() => groupByWeek(filteredTasks), [filteredTasks]);

  const done = tasks.filter(t => t.status === 'done').length;
  const total = tasks.length;
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
  const overdue = tasks.filter(isOverdue).length;

  if (loading || authLoading) {
    return (
      <div className={styles.loadingWrap}>
        <div className={styles.spinner} />
      </div>
    );
  }

  if (errorMsg) return (
    <div className={styles.page}>
      <p className="form-error">{errorMsg}</p>
      <Link to="/projects" className="link">Back to projects</Link>
    </div>
  );

  if (!project) return null;

  return (
    <div className={styles.page}>

      <div className={styles.backRow}>
        <Link to="/projects" className={styles.backBtn}>
          <ArrowLeft size={14} />
          Projects
        </Link>
      </div>

      <div className={styles.hero}>
        <div className={styles.heroLeft}>
          <h1 className={styles.pageTitle}>{project.name}</h1>
          {project.description && (
            <p className={styles.subtitle}>{project.description}</p>
          )}
          <div className={styles.heroStats}>
            <div className={styles.heroStat}>
              <span className={styles.heroStatVal}>{total}</span>
              <span className={styles.heroStatLabel}>Tasks</span>
            </div>
            <div className={styles.heroStatDivider} />
            <div className={styles.heroStat}>
              <span className={styles.heroStatVal} style={{ color: '#1a7a52' }}>{done}</span>
              <span className={styles.heroStatLabel}>Done</span>
            </div>
            <div className={styles.heroStatDivider} />
            <div className={styles.heroStat}>
              <span className={styles.heroStatVal} style={{ color: overdue > 0 ? '#C53030' : 'var(--color-text-secondary)' }}>{overdue}</span>
              <span className={styles.heroStatLabel}>Overdue</span>
            </div>
            <div className={styles.heroStatDivider} />
            <div className={styles.heroStat}>
              <span className={styles.heroStatVal} style={{ color: '#6C3EB6' }}>{pct}%</span>
              <span className={styles.heroStatLabel}>Complete</span>
            </div>
          </div>
        </div>

        <div className={styles.heroRight}>
          <div className={styles.progressRing}>
            <svg width="80" height="80" viewBox="0 0 80 80">
              <circle cx="40" cy="40" r="34" fill="none" stroke="rgba(108,62,182,.1)" strokeWidth="8" />
              <circle
                cx="40" cy="40" r="34"
                fill="none"
                stroke="url(#grad)"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={`${2 * Math.PI * 34}`}
                strokeDashoffset={`${2 * Math.PI * 34 * (1 - pct / 100)}`}
                transform="rotate(-90 40 40)"
                style={{ transition: 'stroke-dashoffset .6s ease' }}
              />
              <defs>
                <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#E56ACF" />
                  <stop offset="100%" stopColor="#6C3EB6" />
                </linearGradient>
              </defs>
            </svg>
            <div className={styles.progressRingLabel}>
              <span className={styles.progressRingPct}>{pct}%</span>
            </div>
          </div>

          {isLeader && (
            <Link
              to={`/tasks/new?project=${project.id}&name=${encodeURIComponent(project.name)}`}
              className={styles.newTaskBtn}
            >
              <Plus size={15} />
              New task
            </Link>
          )}
        </div>
      </div>

      <div className={styles.layout}>

        <div className={styles.mainCol}>

          {(user?.role === 'instructor' || isLeader) && (
            <div className={styles.filterBar}>
              <button
                className={`${styles.memberFilter} ${!selectedMemberId ? styles.memberFilterActive : ''}`}
                onClick={() => setSelectedMemberId(null)}
              >
                All
              </button>
              {teamMembers.map(m => {
                const name = m.full_name ?? m.email;
                const initials = getInitials(name);
                const active = selectedMemberId === m.id;
                return (
                  <button
                    key={m.id}
                    className={`${styles.memberFilter} ${active ? styles.memberFilterActive : ''}`}
                    onClick={() => setSelectedMemberId(active ? null : m.id)}
                    title={name}
                  >
                    <span className={styles.memberFilterAv}>{initials}</span>
                    <span className={styles.memberFilterName}>{name.split(' ')[0]}</span>
                    {m.team_role === 'leader' && <span className={styles.leaderDot} />}
                  </button>
                );
              })}
            </div>
          )}

          {filteredTasks.length === 0 && (
            <div className={styles.emptyTimeline}>
              <Circle size={28} color="var(--color-text-secondary)" />
              <p>No tasks {selectedMemberId ? 'assigned to this member' : 'in this project'} yet.</p>
            </div>
          )}

          {grouped.map(group => (
            <div key={group.label} className={styles.monthGroup}>
              <div className={styles.monthLabel}>
                <span className={styles.monthLabelText}>{group.label}</span>
                <span className={styles.monthLabelCount}>{group.tasks.length}</span>
              </div>

              <div className={styles.taskList}>
                {group.tasks.map((task, idx) => {
                  const cfg = STATUS_CFG[task.status];
                  const overdue = isOverdue(task);
                  const isLast = idx === group.tasks.length - 1;

                  return (
                    <div key={task.id} className={styles.timelineRow}>
                      <div className={styles.timelineLeft}>
                        <div
                          className={styles.timelineDot}
                          style={{ background: overdue ? '#E53E3E' : cfg.color }}
                        />
                        {!isLast && <div className={styles.timelineLine} />}
                      </div>

                      <Link to={`/tasks/${task.id}`} className={`${styles.taskCard} ${overdue ? styles.taskCardOverdue : ''}`}>
                        <div className={styles.taskCardTop}>
                          <div className={styles.taskTitle}>{task.title}</div>
                          {task.due_date && (
                            <span className={styles.taskDueInline} style={{ color: overdue ? '#C53030' : 'var(--color-text-secondary)' }}>
                              {new Date(task.due_date).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) === 'Invalid Date'
                                ? new Date(task.due_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
                                : new Date(task.due_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
                              }
                            </span>
                          )}
                        </div>
                        <div className={styles.taskMeta}>
                          <span className={styles.taskAssignee}>{task.assigneeName}</span>
                          <span
                            className={styles.taskBadge}
                            style={{ background: cfg.bg, color: cfg.color, borderColor: cfg.border }}
                          >
                            {cfg.icon}
                            {cfg.label}
                          </span>
                        </div>
                      </Link>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <aside className={styles.sidebar}>
          <div className={styles.sideCard}>
            <h3 className={styles.sideCardTitle}>Team members</h3>
            <div className={styles.memberList}>
              {teamMembers.map(member => {
                const name = member.full_name ?? member.email;
                const initials = getInitials(name);
                const memberTasks = tasks.filter(t => t.assignee_id === member.id);
                const memberDone = memberTasks.filter(t => t.status === 'done').length;
                const memberTotal = memberTasks.length;
                const memberPct = memberTotal > 0 ? Math.round((memberDone / memberTotal) * 100) : 0;

                return (
                  <div
                    key={member.id}
                    className={`${styles.memberItem} ${selectedMemberId === member.id ? styles.memberItemActive : ''}`}
                    onClick={() => {
                      if (user?.role === 'instructor' || isLeader) {
                        setSelectedMemberId(selectedMemberId === member.id ? null : member.id);
                      }
                    }}
                    style={{ cursor: user?.role === 'instructor' || isLeader ? 'pointer' : 'default' }}
                  >
                    <div className={styles.memberAvatar}>{initials}</div>
                    <div className={styles.memberInfo}>
                      <div className={styles.memberName}>{name}</div>
                      <div className={styles.memberRole}>
                        {member.team_role === 'leader'
                          ? <span className={styles.leaderTag}>Leader</span>
                          : 'Member'
                        }
                      </div>
                      {memberTotal > 0 && (
                        <div className={styles.memberProgress}>
                          <div className={styles.memberProgressBar}>
                            <div
                              className={styles.memberProgressFill}
                              style={{ width: `${memberPct}%` }}
                            />
                          </div>
                          <span className={styles.memberProgressPct}>{memberPct}%</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {canManage && (
            <div className={styles.sideCard}>
              <h3 className={styles.sideCardTitle}>Quick actions</h3>
              <div className={styles.quickActions}>
                {isLeader && (
                  <Link
                    to={`/tasks/new?project=${project.id}&name=${encodeURIComponent(project.name)}`}
                    className={styles.qaBtn}
                  >
                    <Plus size={14} />
                    Add task
                  </Link>
                )}
                <Link to="/teams" className={styles.qaBtn}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>
                  Manage team
                </Link>
              </div>
            </div>
          )}
        </aside>

      </div>

    </div>
  );
}