import { Trash2 } from 'lucide-react';
import styles from '../../styles/AdminUsers.module.css';

interface Props {
    deleteTarget: { id: string; name: string | null };
    onCancel: () => void;
    onConfirm: () => void;
}

export default function DeleteUserModal({ deleteTarget, onCancel, onConfirm }: Props) {
    return (
        <div className={styles.modalOverlay}>
            <div className={styles.modal}>
                <div className={styles.modalHeader}>
                    <Trash2 size={18} color="#C53030" />
                    <h2 className={styles.modalTitle} style={{ color: '#C53030' }}>Delete user</h2>
                </div>
                <p className={styles.modalSub}>
                    Are you sure you want to delete <strong>{deleteTarget.name ?? 'this user'}</strong>?
                    This cannot be undone.
                </p>
                <div className={styles.modalActions}>
                    <button
                        className={styles.modalCancel}
                        onClick={onCancel}
                    >
                        Cancel
                    </button>
                    <button
                        className={styles.modalConfirmDanger}
                        onClick={onConfirm}
                    >
                        Yes, delete
                    </button>
                </div>
            </div>
        </div>
    );
}
