import { supabase } from '../lib/supabaseClient';
import type { Task } from '../types/task';
import type { Notification } from '../types/notification';
import { isRunningProject } from '../utils/projectFilters';

export async function fetchStudentTasks(userId: string) {
    const { data, error } = await supabase
        .from('tasks')
        .select('*, projects(status, due_date)')
        .eq('assigned_to', userId)
        .order('due_date', { ascending: true });

    const filtered = (data ?? []).filter((task: any) => isRunningProject(task.projects));
    return { data: filtered as Task[] | null, error };
}

export async function fetchStudentProjects(userId: string) {
    const { data: memberRows, error: memberError } = await supabase
        .from('team_members')
        .select('team_id')
        .eq('user_id', userId);

    if (memberError || !memberRows?.length) return { data: [], error: memberError };

    const teamIds = memberRows.map(r => r.team_id);

    const { data, error } = await supabase
        .from('projects')
        .select(`*, tasks (id, status)`)
        .in('team_id', teamIds);

    return { data: (data ?? []).filter(isRunningProject), error };
}

export async function fetchUserNotifications(userId: string) {
    const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(10);

    return { data: data as Notification[] | null, error };
}

export async function markNotificationRead(id: string) {
    const { error } = await supabase
        .from('notifications')
        .delete()
        .eq('id', id);
    return { error };
}

export async function markAllNotificationsRead(userId: string) {
    const { error } = await supabase
        .from('notifications')
        .delete()
        .eq('user_id', userId);
    return { error };
}
