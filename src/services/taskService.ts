import { supabase } from '../lib/supabaseClient';
import { logActivity } from './activityLogService';

export async function getTasksByProjectIds(projectIds: string[]) {
    if (!projectIds || projectIds.length === 0) return [];
    
    const { data, error } = await supabase
        .from('tasks')
        .select('id, title, description, status, priority, project_id, assigned_to, due_date, created_at')
        .in('project_id', projectIds);
        
    if (error) throw error;
    return data ?? [];
}

export async function getTasksByProjectId(projectId: string) {
    const { data, error } = await supabase
        .from('tasks')
        .select('id, title, description, status, priority, project_id, assigned_to, due_date, created_at')
        .eq('project_id', projectId);
        
    if (error) throw error;
    return data ?? [];
}

export async function getTasksByUserId(userId: string, authorizedProjectIds?: string[]) {
    let query = supabase
        .from('tasks')
        .select('id, title, description, status, priority, project_id, assigned_to, due_date, created_at, projects(id, name, team_id)')
        .eq('assigned_to', userId);
        
    if (authorizedProjectIds && authorizedProjectIds.length > 0) {
        query = query.in('project_id', authorizedProjectIds);
    } else if (authorizedProjectIds && authorizedProjectIds.length === 0) {
        // If an empty list of authorized projects is provided, return no tasks
        return [];
    }

    const { data, error } = await query.order('due_date', { ascending: true, nullsFirst: false });
        
    if (error) throw error;
    return data ?? [];
}

export async function getTaskById(taskId: string) {
    const { data, error } = await supabase
        .from('tasks')
        .select('id, title, description, status, priority, project_id, assigned_to, due_date, created_at, projects(id, name, team_id, due_date, status)')
        .eq('id', taskId)
        .single();
        
    if (error) throw error;
    return data;
}

export async function createTask(taskData: any) {
    const { data, error } = await supabase
        .from('tasks')
        .insert(taskData)
        .select()
        .single();
        
    if (error) throw error;

    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
        await logActivity({
            user_id: user.id,
            action_type: 'TASK_CREATED',
            entity_type: 'task',
            entity_id: data.id,
            new_value: data.title
        });
    }

    return data;
}

export async function updateTask(taskId: string, updates: any) {
    // Fetch old state to log changes
    const { data: oldTask } = await supabase
        .from('tasks')
        .select('status, assigned_to')
        .eq('id', taskId)
        .single();

    const { data, error } = await supabase
        .from('tasks')
        .update(updates)
        .eq('id', taskId)
        .select()
        .single();
        
    if (error) throw error;

    const { data: { user } } = await supabase.auth.getUser();
    if (user && oldTask) {
        if (updates.status && updates.status !== oldTask.status) {
            await logActivity({
                user_id: user.id,
                action_type: 'STATUS_CHANGED',
                entity_type: 'task',
                entity_id: taskId,
                old_value: oldTask.status,
                new_value: updates.status
            });
        }
        if (updates.assigned_to !== undefined && updates.assigned_to !== oldTask.assigned_to) {
            await logActivity({
                user_id: user.id,
                action_type: 'ASSIGNMENT_CHANGED',
                entity_type: 'task',
                entity_id: taskId,
                old_value: oldTask.assigned_to,
                new_value: updates.assigned_to
            });
        }
    }

    return data;
}

export async function deleteTask(taskId: string) {
    const { data: { user } } = await supabase.auth.getUser();

    const { error } = await supabase
        .from('tasks')
        .delete()
        .eq('id', taskId);
        
    if (error) throw error;

    if (user) {
        await logActivity({
            user_id: user.id,
            action_type: 'TASK_DELETED',
            entity_type: 'task',
            entity_id: taskId
        });
    }
}

export async function getTaskComments(taskId: string) {
    const { data, error } = await supabase
        .from('comments')
        .select('id, task_id, user_id, content, created_at')
        .eq('task_id', taskId)
        .order('created_at', { ascending: true });
        
    if (error) throw error;
    return data ?? [];
}

export async function addTaskComment(commentData: { task_id: string, user_id: string, content: string }) {
    const { data, error } = await supabase
        .from('comments')
        .insert(commentData)
        .select()
        .single();
        
    if (error) throw error;
    return data;
}

export async function deleteTaskComment(commentId: string) {
    const { error } = await supabase
        .from('comments')
        .delete()
        .eq('id', commentId);
        
    if (error) throw error;
}
