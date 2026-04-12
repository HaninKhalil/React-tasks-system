import { CheckCircle } from 'lucide-react';
import styles from '../../styles/task-detail/Toast.module.css';

interface ToastProps {
  message: string;
  onUndo: () => void;
  onClose: () => void;
}

export default function Toast({ message, onUndo, onClose }: ToastProps) {
  return (
    <div className={styles.toast}>
      <div className={styles.toastLeft}>
        <CheckCircle size={14} color="#1a7a52" />
        <span>{message}</span>
      </div>
      <button className={styles.toastUndo} onClick={onUndo}>
        Undo
      </button>
      <button className={styles.toastClose} onClick={onClose}>
        ✕
      </button>
    </div>
  );
}