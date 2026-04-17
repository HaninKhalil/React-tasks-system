import { useState, useRef } from 'react';
import { useAdminUsers } from '../hooks/useAdminUsers';
import { Shield, Trash2, KeyRound, ChevronDown, UserPlus, Pencil, MoreVertical } from 'lucide-react';
import styles from '../styles/AdminUsers.module.css';
import AddUserModal from '../components/instructor/AddUserModal';
import { createUserDirectly } from '../services/accountRequestService';
import { updateUserInfo } from '../services/adminService';
import { useClickOutside } from '../hooks/useClickOutside';

const ROLES = ['student', 'instructor', 'admin'];

function getInitials(name: string | null) {
    if (!name) return '?';
    return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
}

function ActionMenu({ userId, userName, userFullName, userEmail, userRole,
    onEdit, onReset, onDelete }: {
        userId: string; userName: string; userFullName: string | null;
        userEmail: string; userRole: string;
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

export default function AdminUsers() {
    const { users, loading, error, changeRole, removeUser, resetPassword, reload } = useAdminUsers();

    const [search, setSearch] = useState('');
    const [filterRole, setFilterRole] = useState<string>('all');
    const [resetTarget, setResetTarget] = useState<{ id: string; name: string } | null>(null);
    const [newPassword, setNewPassword] = useState('');
    const [pwError, setPwError] = useState('');
    const [pwSuccess, setPwSuccess] = useState('');
    const [pwLoading, setPwLoading] = useState(false);
    const [toast, setToast] = useState('');
    const [showAddModal, setShowAddModal] = useState(false);
    const [newUserForm, setNewUserForm] = useState({ full_name: '', email: '', role: 'student' });
    const [createLoading, setCreateLoading] = useState(false);
    const [createError, setCreateError] = useState<string | null>(null);
    const [editTarget, setEditTarget] = useState<{ id: string; full_name: string | null; email: string } | null>(null);
    const [editName, setEditName] = useState('');
    const [editEmail, setEditEmail] = useState('');
    const [editLoading, setEditLoading] = useState(false);
    const [editError, setEditError] = useState('');

    const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string | null } | null>(null);

    function showToast(msg: string) {
        setToast(msg);
        setTimeout(() => setToast(''), 3000);
    }

    async function handleEditSubmit() {
        if (!editTarget) return;
        setEditError('');
        if (!editName.trim()) { setEditError('Name cannot be empty.'); return; }
        if (!editEmail.trim()) { setEditError('Email cannot be empty.'); return; }

        setEditLoading(true);
        const { error } = await updateUserInfo(editTarget.id, editName.trim(), editEmail.trim());
        setEditLoading(false);

        if (error) {
            setEditError(typeof error === 'string' ? error : 'Failed to update user.');
        } else {
            setEditTarget(null);
            showToast('User updated successfully.');
            reload();
        }
    }

    async function handleCreateUser() {
        if (!newUserForm.full_name || !newUserForm.email) return;
        setCreateLoading(true);
        setCreateError(null);

        const { error } = await createUserDirectly(
            newUserForm.email, newUserForm.full_name, newUserForm.role
        );

        if (error) { setCreateError(error.message); setCreateLoading(false); return; }

        setShowAddModal(false);
        setNewUserForm({ full_name: '', email: '', role: 'student' });
        setCreateLoading(false);
        showToast('Account created successfully.');
        reload();
    }

    async function handleRoleChange(userId: string, newRole: string) {
        const { error } = await changeRole(userId, newRole);
        if (!error) showToast('Role updated successfully.');
    }

    async function handleDelete() {
        if (!deleteTarget) return;
        const { error } = await removeUser(deleteTarget.id);
        if (!error) showToast('User deleted.');
        setDeleteTarget(null);
    }

    async function handleResetSubmit() {
        setPwError(''); setPwSuccess('');
        if (!resetTarget) return;
        if (newPassword.length < 8) { setPwError('Password must be at least 8 characters.'); return; }

        setPwLoading(true);
        const { error } = await resetPassword(resetTarget.id, newPassword);
        setPwLoading(false);

        if (error) {
            setPwError(typeof error === 'string' ? error : 'Failed to reset password.');
        } else {
            setPwSuccess('Password reset successfully.');
            setTimeout(() => { setResetTarget(null); setNewPassword(''); setPwSuccess(''); }, 1500);
        }
    }

    const filtered = users.filter(u => {
        const matchSearch = !search ||
            (u.full_name ?? '').toLowerCase().includes(search.toLowerCase()) ||
            u.email.toLowerCase().includes(search.toLowerCase());
        const matchRole = filterRole === 'all' || u.role === filterRole;
        return matchSearch && matchRole;
    });

    if (loading) return <div className={styles.loadingWrap}><div className={styles.spinner} /></div>;
    if (error) return <div className={styles.error}>{error}</div>;

    return (
        <div className={styles.page}>

            {toast && <div className={styles.toast}>{toast}</div>}

            {/* Reset password modal */}
            {resetTarget && (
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
                            onKeyDown={e => e.key === 'Enter' && handleResetSubmit()}
                            autoFocus
                        />
                        {pwError && <p className={styles.pwError}>{pwError}</p>}
                        {pwSuccess && <p className={styles.pwSuccess}>{pwSuccess}</p>}
                        <div className={styles.modalActions}>
                            <button className={styles.modalCancel} onClick={() => { setResetTarget(null); setNewPassword(''); setPwError(''); }}>
                                Cancel
                            </button>
                            <button className={styles.modalConfirm} onClick={handleResetSubmit} disabled={pwLoading}>
                                {pwLoading ? 'Resetting…' : 'Reset password'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {editTarget && (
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
                            <button className={styles.modalCancel} onClick={() => { setEditTarget(null); setEditError(''); }}>
                                Cancel
                            </button>
                            <button
                                className={styles.modalConfirm}
                                onClick={handleEditSubmit}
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
            )}

            {deleteTarget && (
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
                                onClick={() => setDeleteTarget(null)}
                            >
                                Cancel
                            </button>
                            <button
                                className={styles.modalConfirmDanger}
                                onClick={handleDelete}
                            >
                                Yes, delete
                            </button>
                        </div>
                    </div>
                </div>
            )}
            <div className={styles.ph}>
                <div>
                    <h1>User management</h1>
                    <p className={styles.phSub}>{users.length} total users</p>
                </div>
                <button onClick={() => setShowAddModal(true)} className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <UserPlus size={15} />
                    Add member
                </button>
            </div>

            <div className={styles.toolbar}>
                <input
                    className={styles.search}
                    placeholder="Search by name or email…"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                />
                <div className={styles.roleFilter}>
                    {['all', 'student', 'instructor', 'admin'].map(r => (
                        <button
                            key={r}
                            className={`${styles.roleFilterBtn} ${filterRole === r ? styles.roleFilterActive : ''}`}
                            onClick={() => setFilterRole(r)}
                        >
                            {r.charAt(0).toUpperCase() + r.slice(1)}
                        </button>
                    ))}
                </div>
            </div>

            <div className={styles.tableWrap}>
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
                                            onChange={e => handleRoleChange(u.id, e.target.value)}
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
                                        userId={u.id}
                                        userName={u.full_name ?? u.email}
                                        userFullName={u.full_name}
                                        userEmail={u.email}
                                        userRole={u.role}
                                        onEdit={() => {
                                            setEditTarget({ id: u.id, full_name: u.full_name, email: u.email });
                                            setEditName(u.full_name ?? '');
                                            setEditEmail(u.email);
                                            setEditError('');
                                        }}
                                        onReset={() => {
                                            setResetTarget({ id: u.id, name: u.full_name ?? u.email });
                                            setNewPassword('');
                                            setPwError('');
                                        }}
                                        onDelete={() => setDeleteTarget({ id: u.id, name: u.full_name })}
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

            <AddUserModal
                show={showAddModal}
                onClose={() => { setShowAddModal(false); setCreateError(null); }}
                newUserForm={newUserForm}
                setNewUserForm={setNewUserForm}
                createLoading={createLoading}
                createError={createError}
                handleCreateUser={handleCreateUser}
            />
        </div>
    );
}