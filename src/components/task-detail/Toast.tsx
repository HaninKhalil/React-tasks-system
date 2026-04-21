import { CheckCircle, AlertCircle } from 'lucide-react';
import styles from '../../styles/task-detail/Toast.module.css';

interface ToastProps {
  message: string;
  onUndo?: () => void;
  onClose: () => void;
  type?: 'success' | 'error';
}

export default function Toast({ message, onUndo, onClose, type = 'success' }: ToastProps) {
  return (
    <div className={styles.toast} style={{ background: type === 'error' ? '#fee' : undefined, borderColor: type === 'error' ? '#fcc' : undefined }}>
      <div className={styles.toastLeft}>
        {type === 'error' ? (
           <AlertCircle size={14} color="#c53030" />
        ) : (
           <CheckCircle size={14} color="#1a7a52" />
        )}
        <span style={{ color: type === 'error' ? '#c53030' : 'var(--color-text-primary)' }}>{message}</span>
      </div>
      {onUndo && (
        <button className={styles.toastUndo} onClick={onUndo}>
          Undo
        </button>
      )}
      <button className={styles.toastClose} onClick={onClose} style={{ color: type === 'error' ? '#c53030' : '#888' }}>
        ✕
      </button>
    </div>
  );
}