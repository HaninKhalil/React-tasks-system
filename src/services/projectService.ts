import { supabase } from '../lib/supabaseClient';
import { logActivity } from './activityLogService';

type ProjectWithStatus = {
    id: string;
    due_date?: string | null;
    status?: string | null;
};

function isProjectPastDue(dueDate: string | null | undefined) {
    if (!dueDate) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(dueDate);
    due.setHours(0, 0, 0, 0);
    return due < today;
}

export async function syncOverdueProjects<T extends ProjectWithStatus>(projects: T[]) {
    if (!projects.length) return projects;

    const overdueProjects = projects.filter(
        project => project.status !== 'completed' && isProjectPastDue(project.due_date)
    );

    if (overdueProjects.length === 0) return projects;

    await Promise.all(
        overdueProjects.map(project =>
            supabase
                .from('projects')
                .update({ status: 'completed' })
                .eq('id', project.id)
        )
    );

    const overdueIds = new Set(overdueProjects.map(project => project.id));
    return projects.map(project =>
        overdueIds.has(project.id)
            ? { ...project, status: 'completed' }
            : project
    );
}

export async function getAllProjects() {
    const { data, error } = await supabase
        .from('projects')
        .select('id, name, description, team_id, created_at, due_date, status, created_by');
    if (error) throw error;
    return await syncOverdueProjects(data ?? []);
}

export async function getAuthorizedProjects(userId: string) {
    // 1. Get teams where instructor is a member
    const { data: memberRows, error: memberError } = await supabase
        .from('team_members')
        .select('team_id')
        .eq('user_id', userId);

    if (memberError) throw memberError;
    const teamIds = (memberRows ?? []).map(r => r.team_id);

    // 2. Fetch projects matching ownership or team membership
    let query = supabase
        .from('projects')
        .select('id, name, description, team_id, created_at, due_date, status, created_by');

    if (teamIds.length > 0) {
        query = query.or(`created_by.eq.${userId},team_id.in.(${teamIds.join(',')})`);
    } else {
        query = query.eq('created_by', userId);
    }

    const { data, error } = await query;
    if (error) throw error;
    
    return await syncOverdueProjects(data ?? []);
}

export async function getProjectsByTeamIds(teamIds: string[]) {
    if (!teamIds || teamIds.length === 0) return [];

    const { data, error } = await supabase
        .from('projects')
        .select('id, name, description, team_id, created_at, due_date, status')
        .in('team_id', teamIds)
        .neq('status', 'completed') 

    if (error) throw error;
    return await syncOverdueProjects(data ?? []);
}

export async function getProjectById(projectId: string) {
    const { data, error } = await supabase
        .from('projects')
        .select('id, name, description, team_id, created_at, due_date, status')
        .eq('id', projectId)
        .single();

    if (error) throw error;
    const [project] = await syncOverdueProjects(data ? [data] : []);
    return project ?? null;
}

interface CreateProjectInput {
    name: string;
    description?: string;
    team_id: string;
    created_by: string;
    due_date: string;
}

export async function createProject(input: CreateProjectInput) {
    const { data, error } = await supabase
        .from('projects')
        .insert({
            name: input.name,
            description: input.description ?? null,
            team_id: input.team_id,
            created_by: input.created_by,
            due_date: input.due_date,
        })
        .select()
        .single();

    if (error) throw error;
    return data;
}

export async function updateProjectStatus(projectId: string, status: string) {
    const { data: oldProject } = await supabase
        .from('projects')
        .select('status')
        .eq('id', projectId)
        .single();

    const { error } = await supabase
        .from('projects')
        .update({ status })
        .eq('id', projectId);
    if (error) throw error;

    const { data: { user } } = await supabase.auth.getUser();
    if (user && oldProject?.status !== status) {
        await logActivity({
            user_id: user.id,
            action_type: status === 'completed' ? 'PROJECT_COMPLETED' : 'PROJECT_STATUS_CHANGED',
            entity_type: 'project',
            entity_id: projectId,
            old_value: oldProject?.status ?? undefined,
            new_value: status
        });
    }
}

export async function updateProjectDueDate(projectId: string, dueDate: string) {
    const { data: oldProject } = await supabase
        .from('projects')
        .select('due_date')
        .eq('id', projectId)
        .single();

    const { data, error } = await supabase
        .from('projects')
        .update({ due_date: dueDate, status: 'active' })
        .eq('id', projectId)
        .select('id, name, description, team_id, created_at, due_date, status')
        .single();

    if (error) throw error;

    const { data: { user } } = await supabase.auth.getUser();
    if (user && oldProject?.due_date !== dueDate) {
        await logActivity({
            user_id: user.id,
            action_type: 'PROJECT_DUE_DATE_CHANGED',
            entity_type: 'project',
            entity_id: projectId,
            old_value: oldProject?.due_date ?? undefined,
            new_value: dueDate
        });
    }

    return data;
}

export async function deleteProject(projectId: string) {
    const { data: { user } } = await supabase.auth.getUser();

    const { error } = await supabase
        .from('projects')
        .delete()
        .eq('id', projectId);

    if (error) throw error;

    if (user) {
        await logActivity({
            user_id: user.id,
            action_type: 'PROJECT_DELETED',
            entity_type: 'project',
            entity_id: projectId
        });
    }
}
