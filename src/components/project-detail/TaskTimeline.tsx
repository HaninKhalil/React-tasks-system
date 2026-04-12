import { Link } from 'react-router-dom';
import { Circle, CheckCircle, Clock } from 'lucide-react';
import type { TaskStatus } from '../../types/task';
import styles from '../../styles/project-detail/TaskTimeline.module.css';

const STATUS_CFG: Record<TaskStatus, { label: string; color: string; bg: string; border: string; icon: React.ReactNode }> = {
  todo: { label: 'Todo', color: '#4F6AF5', bg: 'rgba(79,106,245,.08)', border: 'rgba(79,106,245,.2)', icon: <Circle size={13} /> },
  in_progress: { label: 'In progress', color: '#92400E', bg: 'rgba(245,158,11,.1)', border: 'rgba(245,158,11,.3)', icon: <Clock size={13} /> },
  done: { label: 'Done', color: '#1a7a52', bg: 'rgba(62,213,152,.1)', border: 'rgba(62,213,152,.3)', icon: <CheckCircle size={13} /> },
};

interface Task {
  id: string;
  title: string;
  status: TaskStatus;
  due_date: string | null;
  assigneeName: string;
}

interface GroupedTasks {
  label: string;
  tasks: Task[];
}

interface TaskTimelineProps {
  grouped: GroupedTasks[];
  filteredTasks: Task[];
  selectedMemberId: string | null;
}

export default function TaskTimeline({
  grouped,
  filteredTasks,
  selectedMemberId,
}: TaskTimelineProps) {
  if (filteredTasks.length === 0) {
    return (
      <div className={styles.emptyTimeline}>
        <Circle size={28} color="var(--color-text-secondary)" />
        <p>No tasks {selectedMemberId ? 'assigned to this member' : 'in this project'} yet.</p>
      </div>
    );
  }

  return (
    <>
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
                          {new Date(task.due_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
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
    </>
  );
}