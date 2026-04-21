import { useState } from 'react';
import { useAdminUsers } from './useAdminUsers';
import { createUserDirectly } from '../services/accountRequestService';
import { updateUserInfo } from '../services/adminService';

export function useAdminUsersPage() {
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

    return {
        users,
        loading,
        error,
        toast,
        search,
        setSearch,
        filterRole,
        setFilterRole,
        filtered,
        resetTarget,
        setResetTarget,
        newPassword,
        setNewPassword,
        pwError,
        setPwError,
        pwSuccess,
        pwLoading,
        showAddModal,
        setShowAddModal,
        newUserForm,
        setNewUserForm,
        createLoading,
        createError,
        setCreateError,
        editTarget,
        setEditTarget,
        editName,
        setEditName,
        editEmail,
        setEditEmail,
        editLoading,
        editError,
        setEditError,
        deleteTarget,
        setDeleteTarget,
        handleEditSubmit,
        handleCreateUser,
        handleRoleChange,
        handleDelete,
        handleResetSubmit,
    };
}
