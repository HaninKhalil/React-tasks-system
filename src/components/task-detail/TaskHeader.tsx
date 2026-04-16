import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Pencil, Trash2, Link as LinkIcon, Check } from 'lucide-react';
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
  const [copied, setCopied] = useState(false);

  const [copyError, setCopyError] = useState(false);

const handleCopyLink = async () => {
  const url = `${window.location.origin}/tasks/${taskId}`;

  try {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setCopyError(false);
    setTimeout(() => setCopied(false), 2000);
  } catch (err) {
    console.error('Failed to copy:', err);
    setCopyError(true);
    setTimeout(() => setCopyError(false), 2000);
  }
};

  return (
    <div className={styles.cardTop}>
      <div className={styles.titleArea}>
        <div className={styles.statusDot} style={{ background: statusColor }} />
        <h1 className={styles.pageTitle}>{taskTitle}</h1>
      </div>
      <div className={styles.actionBtns}>
        <button
          type="button"
          onClick={handleCopyLink}
          className={`${styles.iconBtn} ${copied ? styles.iconBtnSuccess : ''}`}
        >
          {copied ? <Check size={14} /> : <LinkIcon size={14} />}
          {copyError ? 'Copy failed' : copied ? 'Copied!' : 'Copy Link'}
        </button>
        
        {canManage && (
          <>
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
          </>
        )}
      </div>
    </div>
  );
}