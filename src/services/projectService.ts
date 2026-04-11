import { supabase } from '../lib/supabaseClient';
import { logActivity } from './activityLogService';

export async function getAllProjects() {
    const { data, error } = await supabase
        .from('projects')
        .select('id, name, description, team_id, created_at');
    if (error) throw error;
    return data ?? [];
}

export async function getProjectsByTeamIds(teamIds: string[]) {
    if (!teamIds || teamIds.length === 0) return [];
    
    const { data, error } = await supabase
        .from('projects')
        .select('id, name, description, team_id, created_at')
        .in('team_id', teamIds);
        
    if (error) throw error;
    return data ?? [];
}

export async function getProjectById(projectId: string) {
    const { data, error } = await supabase
        .from('projects')
        .select('id, name, description, team_id, created_at')
        .eq('id', projectId)
        .single();
        
    if (error) throw error;
    return data;
}

export async function createProject(projectData: { name: string, description?: string, team_id: string }) {
    const { data, error } = await supabase
        .from('projects')
        .insert(projectData)
        .select()
        .single();
        
    if (error) throw error;

    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
        await logActivity({
            user_id: user.id,
            action_type: 'PROJECT_CREATED',
            entity_type: 'project',
            entity_id: data.id,
            new_value: data.name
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