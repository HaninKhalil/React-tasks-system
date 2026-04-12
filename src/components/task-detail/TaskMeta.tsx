import styles from '../../styles/task-detail/TaskMeta.module.css';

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
}

export default function TaskMeta({ assigneeName, statusConfig }: TaskMetaProps) {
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
    </div>
  );
}