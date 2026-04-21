import { useState } from 'react';
import { Trash2, KeyRound, Pencil, MoreVertical } from 'lucide-react';
import styles from '../../styles/AdminUsers.module.css';
import { useClickOutside } from '../../hooks/useClickOutside';

export default function ActionMenu({ onEdit, onReset, onDelete }: {
    onEdit: () => void; onReset: () => void; onDelete: () => void;
}) {
    const [open, setOpen] = useState(false);
    const ref = useClickOutside<HTMLDivElement>(() => setOpen(false), open);

    return (
        <div className={styles.menuWrap} ref={ref}>
            <button
                className={styles.menuTrigger}
                onClick={() => setOpen(v => !v)}
                title="Actions"
            >
                <MoreVertical size={16} />
            </button>
            {open && (
                <div className={styles.menuDropdown}>
                    <button className={styles.menuItem} onClick={() => { setOpen(false); onEdit(); }}>
                        <Pencil size={13} />
                        Edit info
                    </button>
                    <button className={styles.menuItem} onClick={() => { setOpen(false); onReset(); }}>
                        <KeyRound size={13} />
                        Reset password
                    </button>
                    <div className={styles.menuDivider} />
                    <button className={`${styles.menuItem} ${styles.menuItemDanger}`} onClick={() => { setOpen(false); onDelete(); }}>
                        <Trash2 size={13} />
                        Delete user
                    </button>
                </div>
            )}
        </div>
    );
}
