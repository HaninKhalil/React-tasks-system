import { Link } from 'react-router-dom';
import { Circle } from 'lucide-react';
import type { TaskStatus } from '../../types/task';
import { PROJECT_DETAIL_STATUS_CONFIG } from '../../constants/projectDetail';
import styles from '../../styles/project-detail/TaskTimeline.module.css';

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
              const cfg = PROJECT_DETAIL_STATUS_CONFIG[task.status];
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
