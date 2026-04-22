import { supabase } from '../lib/supabaseClient';
import { isRunningProject } from '../utils/projectFilters';

export async function fetchAllProjects(instructorId?: string) {
    let query = supabase
        .from('projects')
        .select('*, tasks(id, status)');

    if (instructorId) {
        query = query.eq('created_by', instructorId);
    }

    const { data, error } = await query;
    return { data: (data ?? []).filter(isRunningProject), error };
}

export async function fetchAllTeams(instructorId?: string) {
    let query = supabase
        .from('teams')
        .select('id, name, created_by');

    if (instructorId) {
        query = query.eq('created_by', instructorId);
    }

    const { data, error } = await query;
    return { data, error };
}

export async function fetchAllStudents() {
    const { data, error } = await supabase
        .from('users')
        .select('id, full_name, email, role, avatar')
        .eq('role', 'student');
    return { data, error };
}

export async function fetchAllMemberActivity(instructorId?: string) {
    // Step 1 — get only the teams that belong to this instructor
    let teamQuery = supabase
        .from('teams')
        .select('id, name');

    if (instructorId) {
        teamQuery = teamQuery.eq('created_by', instructorId);
    }

    const { data: instructorTeams, error: teamError } = await teamQuery;
    if (teamError || !instructorTeams?.length) return { data: [], error: teamError };

    const teamIds = instructorTeams.map(t => t.id);
    const teamNameMap = new Map(instructorTeams.map(t => [t.id, t.name]));

    const { data: projects } = await supabase
        .from('projects')
        .select('id, team_id, status, due_date')
        .in('team_id', teamIds);

    const activeProjects = (projects ?? []).filter(isRunningProject);
    const activeProjectIds = activeProjects.map((p: any) => p.id);
    if (activeProjectIds.length === 0) return { data: [], error: null };
    const activeTeamIds = new Set(activeProjects.map((p: any) => p.team_id));

    // Step 2 — get members only from those teams
    const { data: members, error: membersError } = await supabase
        .from('team_members')
        .select('user_id, team_id, users(id, full_name, avatar)')
        .in('team_id', Array.from(activeTeamIds));

    if (membersError || !members) return { data: [], error: membersError };

    const userIds = [...new Set(members.map((m: any) => m.user_id))];

    // Step 3 — get tasks for those users
    const { data: tasks } = await supabase
        .from('tasks')
        .select('assigned_to, status')
        .in('assigned_to', userIds)
        .in('project_id', activeProjectIds);

    const result = members.map((m: any) => ({
        id: m.user_id,
        team_id: m.team_id,
        full_name: m.users?.full_name ?? null,
        avatar: m.users?.avatar ?? null,
        team_name: teamNameMap.get(m.team_id) ?? null,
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
