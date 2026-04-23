import { supabase } from '../lib/supabaseClient';

export type ActivityLog = {
    id: string;
    user_id: string;
    action_type: string;
    entity_type: 'task' | 'project';
    entity_id: string;
    old_value: string | null;
    new_value: string | null;
    created_at: string;
    users?: {
        full_name: string | null;
        email: string;
    } | null;
};

export async function logActivity(payload: {
    user_id: string;
    action_type: string;
    entity_type: 'task' | 'project';
    entity_id: string;
    old_value?: string;
    new_value?: string;
}) {
    const { error } = await supabase
        .from('activity_logs')
        .insert({
            user_id: payload.user_id,
            action_type: payload.action_type,
            entity_type: payload.entity_type,
            entity_id: payload.entity_id,
            old_value: payload.old_value || null,
            new_value: payload.new_value || null,
        });

    if (error) {
        console.error('Failed to log activity:', error);
    }
}

export async function getLogsForEntity(entityType: 'task' | 'project', entityId: string) {
    const { data, error } = await supabase
        .from('activity_logs')
        .select(`
            id, user_id, action_type, entity_type, entity_id, old_value, new_value, created_at,
            users ( full_name, email )
        `)
        .eq('entity_type', entityType)
        .eq('entity_id', entityId)
        .order('created_at', { ascending: false });

     if (error) {
        console.warn('Activity logs unavailable:', error.message);
        return [];
     }
    return data as unknown as ActivityLog[];
}
