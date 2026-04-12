import { Link } from 'react-router-dom';
import { Pencil, Trash2 } from 'lucide-react';
import styles from '../../styles/task-detail/TaskHeader.module.css';

interface TaskHeaderProps {
  taskId: string;
  taskTitle: string;
  statusColor: string;
  canManage: boolean;
  onDelete: () => void;
}

export default function TaskHeader({
  taskId,
  taskTitle,
  statusColor,
  canManage,
  onDelete,
}: TaskHeaderProps) {
  return (
    <div className={styles.cardTop}>
      <div className={styles.titleArea}>
        <div className={styles.statusDot} style={{ background: statusColor }} />
        <h1 className={styles.pageTitle}>{taskTitle}</h1>
      </div>
      {canManage && (
        <div className={styles.actionBtns}>
          <Link to={`/tasks/${taskId}/edit`} className={styles.iconBtn}>
            <Pencil size={14} />
            Edit
          </Link>
          <button
            type="button"
            onClick={onDelete}
            className={`${styles.iconBtn} ${styles.iconBtnDanger}`}
          >
            <Trash2 size={14} />
            Delete
          </button>
        </div>
      )}
    </div>
  );
}