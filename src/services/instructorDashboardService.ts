import { supabase } from '../lib/supabaseClient';

export async function fetchAllProjects() {
    const { data, error } = await supabase
        .from('projects')
        .select('id, name, team_id, tasks(id, status), teams(name)');
    return { data, error };
}

export async function fetchAllTeams() {
    const { data, error } = await supabase
        .from('teams')
        .select('id, name, created_by');
    return { data, error };
}

export async function fetchAllStudents() {
    const { data, error } = await supabase
        .from('users')
        .select('id, full_name, email, role, avatar')
        .eq('role', 'student');
    return { data, error };
}

export async function fetchAllMemberActivity() {
    const { data: members, error: membersError } = await supabase
        .from('team_members')
        .select('user_id, team_id, users(id, full_name, email, avatar), teams(name)');

    if (membersError || !members) return { data: [], error: membersError };

    const userIds = [...new Set(members.map((m: any) => m.user_id))];

    const { data: tasks } = await supabase
        .from('tasks')
        .select('assigned_to, status')
        .in('assigned_to', userIds);

    const result = members.map((m: any) => ({
        id: m.user_id,
        full_name: m.users?.full_name ?? null,
        email: m.users?.email ?? null,
        avatar: m.users?.avatar ?? null,
        team_id: m.team_id,
        team_name: m.teams?.name ?? null,
        todo: (tasks ?? []).filter((t: any) => t.assigned_to === m.user_id && t.status === 'todo').length,
        in_progress: (tasks ?? []).filter((t: any) => t.assigned_to === m.user_id && t.status === 'in_progress').length,
        done: (tasks ?? []).filter((t: any) => t.assigned_to === m.user_id && t.status === 'done').length,
    }));

    return { data: result, error: null };
}

export async function fetchPendingRequests() {
    const { data, error } = await supabase
        .from('account_requests')
        .select('*')
        .eq('status', 'pending')
        .order('created_at', { ascending: false });
    return { data, error };
}