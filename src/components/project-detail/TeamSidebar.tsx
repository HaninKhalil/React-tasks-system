import { Link } from 'react-router-dom';
import { useState } from 'react';
import { getInitials } from '../../utils/taskUtils';
import styles from '../../styles/project-detail/TeamSidebar.module.css';

interface TeamMember {
  id: string;
  full_name: string | null;
  email: string;
  team_role: string;
  avatar: string | null;
}

interface Task {
  id: string;
  assignee_id: string | null;
  status: string;
}

interface TeamSidebarProps {
  teamMembers: TeamMember[];
  tasks: Task[];
  selectedMemberId: string | null;
  onSelectMember: (memberId: string | null) => void;
  canManage: boolean;
  isLeader: boolean;
  projectId: string;
  projectName: string;
  projectDueDate: string | null;
  projectStatus: string;
  userRole: string | undefined;
  onMarkComplete: () => Promise<void>;
  isMarkingComplete: boolean;
  onUpdateDueDate: (dueDate: string) => Promise<void>;
  isUpdatingDueDate: boolean;
}

export default function TeamSidebar({
  teamMembers,
  tasks,
  selectedMemberId,
  onSelectMember,
  canManage,
  isLeader,
  projectId,
  projectName,
  projectDueDate,
  projectStatus,
  userRole,
  onMarkComplete,
  isMarkingComplete,
  onUpdateDueDate,
  isUpdatingDueDate,
}: TeamSidebarProps) {
  const [isEditingDueDate, setIsEditingDueDate] = useState(false);
  const [dueDateInput, setDueDateInput] = useState(projectDueDate ?? '');

  return (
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
                  if (userRole === 'instructor' || isLeader) {
                    onSelectMember(selectedMemberId === member.id ? null : member.id);
                  }
                }}
                style={{ cursor: userRole === 'instructor' || isLeader ? 'pointer' : 'default' }}
              >
                <div className={styles.memberAvatar}>
                  {member.avatar
                    ? <img src={member.avatar} alt={name} style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
                    : initials}
                </div>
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
              <>
                <Link
                  to={`/tasks/new?project=${projectId}&name=${encodeURIComponent(projectName)}`}
                  className={styles.qaBtn}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                  Add task
                </Link>

                {projectStatus !== 'completed' && (
                  <button
                    type="button"
                    className={`${styles.qaBtn} ${styles.qaBtnSuccess}`}
                    onClick={() => void onMarkComplete()}
                    disabled={isMarkingComplete}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M20 6L9 17l-5-5" />
                    </svg>
                    {isMarkingComplete ? 'Saving…' : 'Mark as complete'}
                  </button>
                )}
              </>
            )}

            {userRole === 'instructor' && (
              <>
                <button
                  type="button"
                  className={styles.qaBtn}
                  onClick={() => {
                    setDueDateInput(projectDueDate ?? '');
                    setIsEditingDueDate(prev => !prev);
                  }}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 7.5V6a2 2 0 0 0-2-2h-1.5" />
                    <path d="M7.5 4H6a2 2 0 0 0-2 2v1.5" />
                    <path d="M4 16.5V18a2 2 0 0 0 2 2h1.5" />
                    <path d="M16.5 20H18a2 2 0 0 0 2-2v-1.5" />
                    <path d="M8 11h8" />
                    <path d="M8 15h5" />
                    <path d="M8 7h8" />
                  </svg>
                  {isEditingDueDate ? 'Cancel due date edit' : 'Change due date'}
                </button>

                {isEditingDueDate && (
                  <form
                    className={styles.dueDateForm}
                    onSubmit={async (e) => {
                      e.preventDefault();
                      if (!dueDateInput) return;
                      await onUpdateDueDate(dueDateInput);
                      setIsEditingDueDate(false);
                    }}
                  >
                    <label className={styles.dueDateLabel}>Project due date</label>
                    <input
                      type="date"
                      className={styles.dueDateInput}
                      value={dueDateInput}
                      onChange={(e) => setDueDateInput(e.target.value)}
                      required
                    />
                    <button
                      type="submit"
                      className={styles.qaBtn}
                      disabled={isUpdatingDueDate || !dueDateInput}
                    >
                      {isUpdatingDueDate ? 'Saving…' : 'Save due date'}
                    </button>
                  </form>
                )}

                <Link to="/teams" className={styles.qaBtn}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                  </svg>
                  Manage team
                </Link>
              </>
            )}

          </div>
        </div>
      )}
    </aside>
  );
}
