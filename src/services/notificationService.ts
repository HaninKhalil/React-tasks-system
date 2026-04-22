import { supabase } from '../lib/supabaseClient';

export async function notifyTaskAssigned(
    assigneeId: string,
    taskTitle: string,
    taskId: string,
    projectId: string
) {
    await supabase.from('notifications').insert({
        user_id: assigneeId,
        type: 'new_task',
        message: `You were assigned: ${taskTitle}`,
        link: `/tasks/${taskId}`,
        task_id: taskId,
        project_id: projectId,
        is_read: false,
    });
}

export async function notifyStatusChanged(
    teamId: string,
    actorName: string,
    taskTitle: string,
    taskId: string,
    newStatus: string,
    excludeUserId: string
) {
    const { data: leaders } = await supabase
        .from('team_members')
        .select('user_id')
        .eq('team_id', teamId)
        .eq('team_role', 'leader');

    if (!leaders?.length) return;

    const label = newStatus.replace('_', ' ');

    const inserts = leaders
        .filter(l => l.user_id !== excludeUserId)
        .map(l => ({
            user_id: l.user_id,
            type: 'task_update',
            message: `${actorName} marked "${taskTitle}" as ${label}`,
            link: `/tasks/${taskId}`,
            task_id: taskId,
            is_read: false,
        }));

    if (inserts.length > 0) {
        await supabase.from('notifications').insert(inserts);
    }
}

export async function notifyTeamNewTask(
    teamId: string,
    taskTitle: string,
    taskId: string,
    projectId: string,
    excludeUserId: string
) {
    const { data: members } = await supabase
        .from('team_members')
        .select('user_id')
        .eq('team_id', teamId);

    if (!members?.length) return;

    const inserts = members
        .filter(m => m.user_id !== excludeUserId)
        .map(m => ({
            user_id: m.user_id,
            type: 'new_task',
            message: `New task added: ${taskTitle}`,
            link: `/tasks/${taskId}`,
            task_id: taskId,
            project_id: projectId,
            is_read: false,
        }));

    if (inserts.length > 0) {
        await supabase.from('notifications').insert(inserts);
    }
}

export async function notifyProjectCompleted(
    teamId: string,
    actorName: string,
    projectName: string,
    projectId: string,
    excludeUserId: string
) {
    const [{ data: members }, { data: instructors }] = await Promise.all([
        supabase
            .from('team_members')
            .select('user_id')
            .eq('team_id', teamId),
        supabase
            .from('users')
            .select('id')
            .eq('role', 'instructor'),
    ]);

    const recipientIds = new Set<string>();
    (members ?? []).forEach((m: any) => {
        if (m.user_id !== excludeUserId) recipientIds.add(m.user_id);
    });
    (instructors ?? []).forEach((u: any) => {
        if (u.id !== excludeUserId) recipientIds.add(u.id);
    });

    const inserts = Array.from(recipientIds).map(userId => ({
        user_id: userId,
        type: 'task_update' as const,
        message: `${actorName} marked project "${projectName}" as complete`,
        link: `/projects/${projectId}`,
        project_id: projectId,
        is_read: false,
    }));

    if (inserts.length > 0) {
        await supabase.from('notifications').insert(inserts);
    }
}

export async function notifyProjectDueDateChanged(
    teamId: string,
    actorName: string,
    projectName: string,
    projectId: string,
    oldDueDate: string | null,
    newDueDate: string,
    excludeUserId: string
) {
    const { data: members } = await supabase
        .from('team_members')
        .select('user_id')
        .eq('team_id', teamId);

    if (!members?.length) return;

    const formatDate = (date: string | null) =>
        date ? new Date(`${date}T00:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'not set';

    const inserts = members
        .filter((m: any) => m.user_id !== excludeUserId)
        .map((m: any) => ({
            user_id: m.user_id,
            type: 'task_update' as const,
            message: `${actorName} changed "${projectName}" due date from ${formatDate(oldDueDate)} to ${formatDate(newDueDate)}`,
            link: `/projects/${projectId}`,
            project_id: projectId,
            is_read: false,
        }));

    if (inserts.length > 0) {
        await supabase.from('notifications').insert(inserts);
    }
}
