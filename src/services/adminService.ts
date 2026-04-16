import { supabase } from '../lib/supabaseClient';

export interface AdminUser {
    id: string;
    full_name: string | null;
    email: string;
    role: string;
    avatar: string | null;
    created_at: string;
}

export async function fetchAllUsers(): Promise<{ data: AdminUser[]; error: any }> {
    const { data, error } = await supabase
        .from('users')
        .select('id, full_name, email, role, avatar, created_at')
        .order('created_at', { ascending: false });

    return { data: (data as AdminUser[]) ?? [], error };
}
export async function updateUserRole(userId: string, newRole: string) {
    const { error } = await supabase
        .from('users')
        .update({ role: newRole })
        .eq('id', userId);

    return { error };
}

export async function deleteUser(userId: string) {
    const { error } = await supabase
        .from('users')
        .delete()
        .eq('id', userId);

    return { error };
}

export async function updateUserInfo(userId: string, fullName: string, email: string) {
    const { error: profileError } = await supabase
        .from('users')
        .update({ full_name: fullName, email: email })
        .eq('id', userId);

    if (profileError) return { error: profileError.message };

    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return { error: 'Not authenticated' };

    const res = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/update-user-info`,
        {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${session.access_token}`,
            },
            body: JSON.stringify({ userId, email, fullName }),
        }
    );

    const json = await res.json();
    if (!res.ok) return { error: json.error ?? 'Failed to update auth email' };
    return { error: null };
}

export async function resetUserPassword(userId: string, newPassword: string) {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return { error: 'Not authenticated' };

    const res = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/reset-user-password`,
        {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${session.access_token}`,
            },
            body: JSON.stringify({ userId, newPassword }),
        }
    );

    const json = await res.json();
    if (!res.ok) return { error: json.error ?? 'Failed to reset password' };
    return { error: null };
}