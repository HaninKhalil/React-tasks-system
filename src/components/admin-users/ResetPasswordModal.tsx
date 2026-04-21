import { KeyRound } from 'lucide-react';
import styles from '../../styles/AdminUsers.module.css';

interface Props {
    resetTarget: { id: string; name: string };
    newPassword: string;
    setNewPassword: (v: string) => void;
    pwError: string;
    pwSuccess: string;
    pwLoading: boolean;
    onCancel: () => void;
    onSubmit: () => void;
}

export default function ResetPasswordModal({
    resetTarget, newPassword, setNewPassword,
    pwError, pwSuccess, pwLoading, onCancel, onSubmit,
}: Props) {
    return (
        <div className={styles.modalOverlay}>
            <div className={styles.modal}>
                <div className={styles.modalHeader}>
                    <KeyRound size={18} color="var(--color-primary)" />
                    <h2 className={styles.modalTitle}>Reset password</h2>
                </div>
                <p className={styles.modalSub}>Setting new password for <strong>{resetTarget.name}</strong></p>
                <input
                    type="password"
                    className={styles.modalInput}
                    placeholder="New password (min 8 chars)"
                    value={newPassword}
                    onChange={e => setNewPassword(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && onSubmit()}
                    autoFocus
                />
                {pwError && <p className={styles.pwError}>{pwError}</p>}
                {pwSuccess && <p className={styles.pwSuccess}>{pwSuccess}</p>}
                <div className={styles.modalActions}>
                    <button className={styles.modalCancel} onClick={onCancel}>
                        Cancel
                    </button>
                    <button className={styles.modalConfirm} onClick={onSubmit} disabled={pwLoading}>
                        {pwLoading ? 'Resetting…' : 'Reset password'}
                    </button>
                </div>
            </div>
        </div>
    );
}
