import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Plus, CheckCircle, Clock, Circle } from 'lucide-react';
import styles from '../styles/ProjectDetail.module.css';
import type { TaskStatus } from '../types/task';
import { useProjectDetailData, getInitials } from '../hooks/useProjectDetailData';

const STATUS_CFG: Record<TaskStatus, { label: string; color: string; bg: string; border: string; icon: React.ReactNode }> = {
  todo: { label: 'Todo', color: '#4F6AF5', bg: 'rgba(79,106,245,.08)', border: 'rgba(79,106,245,.2)', icon: <Circle size={13} /> },
  in_progress: { label: 'In progress', color: '#92400E', bg: 'rgba(245,158,11,.1)', border: 'rgba(245,158,11,.3)', icon: <Clock size={13} /> },

  done: { label: 'Done', color: '#1a7a52', bg: 'rgba(62,213,152,.1)', border: 'rgba(62,213,152,.3)', icon: <CheckCircle size={13} /> },
};

export default function ProjectDetail() {
  const { id } = useParams();
  const {
    loading, errorMsg, project, teamMembers, selectedMemberId,
    setSelectedMemberId, canManage, isLeader, tasks, filteredTasks,
    grouped, done, total, pct, overdue, user
  } = useProjectDetailData(id);

  if (loading) {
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
              <span className={styles.heroStatVal} style={{ color: 'var(--color-primary)' }}>{pct}%</span>
              <span className={styles.heroStatLabel}>Complete</span>
            </div>
          </div>
        </div>

        <div className={styles.heroRight}>
          <div className={styles.progressRing}>
            <svg width="80" height="80" viewBox="0 0 80 80">
              <circle cx="40" cy="40" r="34" fill="none" stroke="rgba(79,106,245,.1)" strokeWidth="8" />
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
                  <stop offset="0%" stopColor="#6C54E8" />
                  <stop offset="100%" stopColor="#4F6AF5" />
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
                  const overdue = task.due_date ? new Date(task.due_date) < new Date() : false;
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