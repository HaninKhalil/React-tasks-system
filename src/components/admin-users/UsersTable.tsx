import { Shield, ChevronDown } from 'lucide-react';
import styles from '../../styles/AdminUsers.module.css';
import { type AdminUser } from '../../services/adminService';
import ActionMenu from './ActionMenu';

const ROLES = ['student', 'instructor', 'admin'];

function getInitials(name: string | null) {
    if (!name) return '?';
    return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
}

interface Props {
    filtered: AdminUser[];
    onRoleChange: (userId: string, newRole: string) => void;
    onEdit: (user: AdminUser) => void;
    onReset: (user: AdminUser) => void;
    onDelete: (user: AdminUser) => void;
}

export default function UsersTable({ filtered, onRoleChange, onEdit, onReset, onDelete }: Props) {
    return (
        <div className={`${styles.tableWrap} animate-fade-up delay-2`}>
            <table className={styles.table}>
                <thead>
                    <tr>
                        <th>User</th>
                        <th>Email</th>
                        <th>Role</th>
                        <th>Joined</th>
                        <th></th>
                    </tr>
                </thead>
                <tbody>
                    {filtered.map(u => (
                        <tr key={u.id}>
                            <td>
                                <div className={styles.userCell}>
                                    <div className={styles.avatar} style={{
                                        background: u.role === 'admin'
                                            ? 'linear-gradient(135deg,#F97316,#EA580C)'
                                            : u.role === 'instructor'
                                                ? 'linear-gradient(135deg,#6C54E8,#4F6AF5)'
                                                : 'linear-gradient(135deg,#3ECFAB,#1B9E82)'
                                    }}>
                                        {u.avatar ? <img src={u.avatar} alt="" /> : getInitials(u.full_name)}
                                    </div>
                                    <span className={styles.userName}>
                                        {u.full_name ?? '—'}
                                        {u.role === 'admin' && <Shield size={12} color="#F97316" style={{ marginLeft: 4 }} />}
                                    </span>
                                </div>
                            </td>
                            <td className={styles.emailCell}>{u.email}</td>
                            <td>
                                <div className={styles.roleSelectWrap}>
                                    <select
                                        className={styles.roleSelect}
                                        value={u.role}
                                        onChange={e => onRoleChange(u.id, e.target.value)}
                                    >
                                        {ROLES.map(r => (
                                            <option key={r} value={r}>
                                                {r.charAt(0).toUpperCase() + r.slice(1)}
                                            </option>
                                        ))}
                                    </select>
                                    <ChevronDown size={12} className={styles.selectChevron} />
                                </div>
                            </td>
                            <td className={styles.dateCell}>
                                {new Date(u.created_at).toLocaleDateString('en-US', {
                                    month: 'short', day: 'numeric', year: 'numeric',
                                })}
                            </td>
                            <td>
                                <ActionMenu
                                    onEdit={() => onEdit(u)}
                                    onReset={() => onReset(u)}
                                    onDelete={() => onDelete(u)}
                                />
                            </td>
                        </tr>
                    ))}
                    {filtered.length === 0 && (
                        <tr>
                            <td colSpan={5} className={styles.empty}>No users found.</td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    );
}
