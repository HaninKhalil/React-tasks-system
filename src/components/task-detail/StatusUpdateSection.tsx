import { STATUS_CONFIG } from '../../constants/statusConfig';
import type { TaskStatus } from '../../types/task';
import styles from '../../styles/task-detail/StatusUpdate.module.css';

const STATUS_OPTIONS = (Object.entries(STATUS_CONFIG) as [TaskStatus, typeof STATUS_CONFIG[TaskStatus]][]).map(
  ([value, cfg]) => ({ value, ...cfg })
);

interface StatusUpdateSectionProps {
  currentStatus: TaskStatus;
  onStatusChange: (status: TaskStatus) => void;
}

export default function StatusUpdateSection({
  currentStatus,
  onStatusChange,
}: StatusUpdateSectionProps) {
  return (
    <div className={styles.statusSection}>
      <p className={styles.statusSectionLabel}>Update status</p>
      <div className={styles.statusToggleGroup}>
        {STATUS_OPTIONS.map(opt => (
          <button
            key={opt.value}
            onClick={() => onStatusChange(opt.value)}
            className={`${styles.statusToggle} ${currentStatus === opt.value ? styles.statusToggleActive : ''}`}
            style={currentStatus === opt.value ? {
              background: opt.bg,
              color: opt.color,
              borderColor: opt.border,
            } : {}}
          >
            {opt.icon}
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}