import { Pencil } from 'lucide-react';
import styles from '../../styles/AdminUsers.module.css';

interface Props {
    editTarget: { id: string; full_name: string | null; email: string };
    editName: string;
    setEditName: (v: string) => void;
    editEmail: string;
    setEditEmail: (v: string) => void;
    editError: string;
    editLoading: boolean;
    onCancel: () => void;
    onSubmit: () => void;
}

export default function EditUserModal({
    editTarget, editName, setEditName, editEmail, setEditEmail,
    editError, editLoading, onCancel, onSubmit,
}: Props) {
    return (
        <div className={styles.modalOverlay}>
            <div className={styles.modal}>
                <div className={styles.modalHeader}>
                    <Pencil size={18} color="var(--color-primary)" />
                    <h2 className={styles.modalTitle}>Edit user</h2>
                </div>
                <p className={styles.modalSub}>Editing <strong>{editTarget.full_name ?? editTarget.email}</strong></p>
                <input
                    type="text"
                    className={styles.modalInput}
                    placeholder="Full name"
                    value={editName}
                    onChange={e => setEditName(e.target.value)}
                />
                <input
                    type="email"
                    className={styles.modalInput}
                    placeholder="Email"
                    value={editEmail}
                    onChange={e => setEditEmail(e.target.value)}
                />
                {editError && <p className={styles.pwError}>{editError}</p>}
                <div className={styles.modalActions}>
                    <button className={styles.modalCancel} onClick={onCancel}>
                        Cancel
                    </button>
                    <button
                        className={styles.modalConfirm}
                        onClick={onSubmit}
                        disabled={
                            editLoading ||
                            (editName.trim() === (editTarget.full_name ?? '') &&
                                editEmail.trim() === editTarget.email)
                        }
                    >
                        {editLoading ? 'Saving…' : 'Save changes'}
                    </button>
                </div>
            </div>
        </div>
    );
}
