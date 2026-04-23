import styles from '../../styles/task-detail/TaskMeta.module.css';
import { PRIORITY_CONFIG } from '../../constants/priorityConfig';
import type { TaskPriority } from '../../types/task';

interface StatusConfig {
  bg: string;
  color: string;
  border: string;
  icon: React.ReactNode;
  label: string;
}

interface TaskMetaProps {
  assigneeName: string;
  statusConfig: StatusConfig;
  priority: TaskPriority;
}

export default function TaskMeta({ assigneeName, statusConfig, priority }: TaskMetaProps) {
  const priorityCfg = PRIORITY_CONFIG[priority];

  return (
    <div className={styles.metaRow}>
      <div className={styles.metaChip}>
        <span className={styles.metaLabel}>Assignee</span>
        <span className={styles.metaValue}>{assigneeName}</span>
      </div>
      <div className={styles.metaChip}>
        <span className={styles.metaLabel}>Status</span>
        <span
          className={styles.statusPill}
          style={{
            background: statusConfig.bg,
            color: statusConfig.color,
            borderColor: statusConfig.border,
          }}
        >
          {statusConfig.icon}
          {statusConfig.label}
        </span>
      </div>
      <div className={styles.metaChip}>
        <span className={styles.metaLabel}>Priority</span>
        <span
          className={styles.statusPill}
          style={{
            background: priorityCfg.bg,
            color: priorityCfg.color,
            borderColor: priorityCfg.border,
          }}
        >
          {priorityCfg.label}
        </span>
      </div>
    </div>
  );
}