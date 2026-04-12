import { useEffect, useState } from 'react';
import {
    fetchAllUsers, updateUserRole,
    deleteUser, resetUserPassword,
    type AdminUser,
} from '../services/adminService';

export function useAdminUsers() {
    const [users, setUsers] = useState<AdminUser[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => { loadUsers(); }, []);

    async function loadUsers() {
        setLoading(true);
        const { data, error } = await fetchAllUsers();
        if (error) setError('Failed to load users.');
        setUsers(data);
        setLoading(false);
    }

    async function changeRole(userId: string, newRole: string) {
        const { error } = await updateUserRole(userId, newRole);
        if (!error) {
            setUsers(prev => prev.map(u =>
                u.id === userId ? { ...u, role: newRole } : u
            ));
        }
        return { error };
    }

    async function removeUser(userId: string) {
        const { error } = await deleteUser(userId);
        if (!error) setUsers(prev => prev.filter(u => u.id !== userId));
        return { error };
    }

    async function resetPassword(userId: string, newPassword: string) {
        return await resetUserPassword(userId, newPassword);
    }

    return { users, loading, error, changeRole, removeUser, resetPassword, reload: loadUsers };
}