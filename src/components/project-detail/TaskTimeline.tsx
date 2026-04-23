import { Link } from 'react-router-dom';
import { Circle, Clock, AlertTriangle } from 'lucide-react';
import type { TaskStatus, TaskPriority } from '../../types/task';
import { PROJECT_DETAIL_STATUS_CONFIG } from '../../constants/projectDetail';
import { getDueDateCountdown } from '../../constants/taskDetail';
import { PRIORITY_CONFIG } from '../../constants/priorityConfig';
import styles from '../../styles/project-detail/TaskTimeline.module.css';

interface Task {
  id: string;
  title: string;
  status: TaskStatus;
  priority: TaskPriority;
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
              const priorityCfg = PRIORITY_CONFIG[task.priority ?? 'medium'];
              const countdown = getDueDateCountdown(task.due_date);
              const isLast = idx === group.tasks.length - 1;

              return (
                <div key={task.id} className={styles.timelineRow}>
                  <div className={styles.timelineLeft}>
                    <div
                      className={styles.timelineDot}
                      style={{ background: countdown.isOverdue ? '#E53E3E' : cfg.color }}
                    />
                    {!isLast && <div className={styles.timelineLine} />}
                  </div>

                  <Link to={`/tasks/${task.id}`} className={`${styles.taskCard} ${countdown.isOverdue ? styles.taskCardOverdue : ''}`}>
                    <div className={styles.taskCardTop}>
                      <div className={styles.taskTitle}>{task.title}</div>
                      {task.due_date && (
                        <span 
                          className={`${styles.taskDueInline} ${countdown.isOverdue ? styles.taskDueOverdue : ''} ${countdown.isDueSoon && !countdown.isOverdue ? styles.taskDueSoon : ''}`}
                        >
                          {countdown.isOverdue ? (
                            <AlertTriangle size={12} />
                          ) : (
                            <Clock size={12} />
                          )}
                          {countdown.text}
                        </span>
                      )}
                    </div>
                    <div className={styles.taskMeta}>
                      <span className={styles.taskAssignee}>{task.assigneeName}</span>
                      <span
                        className={styles.taskBadge}
                        style={{ background: priorityCfg.bg, color: priorityCfg.color, borderColor: priorityCfg.border }}
                      >
                        {priorityCfg.label}
                      </span>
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