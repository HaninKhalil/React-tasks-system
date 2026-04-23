import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuthContext } from '../context/AuthContext';
import { getProjectsByTeamIds } from '../services/projectService';
import { getTeamMembers } from '../services/teamService';
import { getUsersByIds } from '../services/userService';
import { createTask, updateTask, getTaskById } from '../services/taskService';
import { supabase } from '../lib/supabaseClient';
import { notifyTaskAssigned, notifyTeamNewTask } from '../services/notificationService';
import type { TaskStatus, TaskPriority } from '../types/task';

export interface Project {
    id: string;
    name: string;
    team_id: string;
    due_date?: string | null;
    status?: string | null;
}

export interface Member {
    id: string;
    full_name: string | null;
    email: string;
}

export function useCreateTaskData(editTaskId?: string) {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const { user, isLeaderOfAny, isLeaderOf, memberships } = useAuthContext();

    const isEditMode = Boolean(editTaskId);

    const defaultProjectId = searchParams.get('project') ?? '';
    const defaultProjectName = searchParams.get('name') ?? '';

    const [projects, setProjects] = useState<Project[]>([]);
    const [members, setMembers] = useState<Member[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isCreating, setIsCreating] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [permissionDenied, setPermissionDenied] = useState(false);
    const [loadedProjectName, setLoadedProjectName] = useState('');
    const [originalAssignee, setOriginalAssignee] = useState<string | null>(null);
    const [projectDueDate, setProjectDueDate] = useState<string | null>(null);

    const [form, setForm] = useState({
        title: '',
        description: '',
        project_id: defaultProjectId,
        assigned_to: '',
        due_date: '',
        status: 'todo' as TaskStatus,
        priority: 'medium' as TaskPriority,
    });

    useEffect(() => {
        async function load() {
            if (!user) { setIsLoading(false); return; }
            if (!isEditMode && !isLeaderOfAny) { setIsLoading(false); return; }

            const leaderTeamIds = memberships
                .filter(m => m.team_role === 'leader')
                .map(m => m.team_id);

            try {
                const projectsData = await getProjectsByTeamIds(leaderTeamIds);
                // Filter out done projects and overdue projects (due date has passed)
                const today = new Date().toISOString().split('T')[0];
                const activeProjects = (projectsData as Project[]).filter(p => {
                    const isDone = p.status === 'done';
                    const isOverdue = p.due_date && p.due_date < today;
                    return !isDone && !isOverdue;
                });
                setProjects(activeProjects);
            } catch (err) {
                console.error(err);
            } finally {
                if (!isEditMode) setIsLoading(false);
            }
        }
        load();
    }, [user, isLeaderOfAny, memberships, isEditMode]);

    useEffect(() => {
        if (!isEditMode || !editTaskId || !user) return;

        async function loadTask() {
            setIsLoading(true);
            try {
                const task: any = await getTaskById(editTaskId!);
                if (!task) { setError('Task not found.'); return; }

                const teamId = task.projects?.team_id;
                const allowed = user!.role === 'instructor' || (teamId && isLeaderOf(teamId));
                if (!allowed) { setPermissionDenied(true); return; }

                setForm({
                    title: task.title ?? '',
                    description: task.description ?? '',
                    project_id: task.project_id,
                    assigned_to: task.assigned_to ?? '',
                    due_date: task.due_date ?? '',
                    status: (task.status ?? 'todo') as TaskStatus,
                    priority: (task.priority ?? 'medium') as TaskPriority,
                });
                setOriginalAssignee(task.assigned_to ?? null);
                setLoadedProjectName(task.projects?.name ?? '');
            } catch (err: any) {
                setError(err.message || 'Failed to load task.');
            } finally {
                setIsLoading(false);
            }
        }
        loadTask();
    }, [isEditMode, editTaskId, user, isLeaderOf]);

    useEffect(() => {
        const project = projects.find(p => p.id === form.project_id);
        setProjectDueDate(project?.due_date ?? null);
    }, [form.project_id, projects]);

    useEffect(() => {
        async function loadMembers() {
            if (!form.project_id) { setMembers([]); return; }

            const project = projects.find(p => p.id === form.project_id);
            let teamId = project?.team_id;

            if (!teamId && isEditMode && editTaskId) {
                try {
                    const t: any = await getTaskById(editTaskId);
                    teamId = t?.projects?.team_id;
                } catch { }
            }
            if (!teamId) return;

            try {
                const memberRows = await getTeamMembers(teamId);
                const userIds = (memberRows ?? []).map((m: any) => m.user_id);
                if (!userIds.length) { setMembers([]); return; }

                const usersData = await getUsersByIds(userIds);
                setMembers((usersData as Member[]) ?? []);
            } catch (err) {
                console.error(err);
            }
        }
        loadMembers();
    }, [form.project_id, projects, isEditMode, editTaskId]);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (!user || !form.project_id || !form.title.trim()) return;

        // Validation: assignee and due date are mandatory 
        if (!form.assigned_to) {
            setError('Please assign this task to a team member.');
            return;
        }
        if (!form.due_date) {
            setError('Please set a due date for this task.');
            return;
        }
        if (projectDueDate && form.due_date > projectDueDate) {
            setError('Task due date cannot be later than the project due date.');
            return;
        }

        setIsCreating(true);
        setError(null);

        try {
            if (isEditMode && editTaskId) {
                await updateTask(editTaskId, {
                    title: form.title.trim(),
                    description: form.description.trim() || null,
                    project_id: form.project_id,
                    assigned_to: form.assigned_to || null,
                    due_date: form.due_date || null,
                    status: form.status,
                    priority: form.priority,
                });

                const newAssignee = form.assigned_to || null;
                if (newAssignee && newAssignee !== originalAssignee) {
                    await notifyTaskAssigned(
                        newAssignee,
                        form.title.trim(),
                        editTaskId,
                        form.project_id
                    );
                }

                navigate(`/tasks/${editTaskId}`);
            } else {
                const data = await createTask({
                    title: form.title.trim(),
                    description: form.description.trim() || null,
                    project_id: form.project_id,
                    assigned_to: form.assigned_to || null,
                    due_date: form.due_date || null,
                    status: 'todo',
                    priority: form.priority,
                });

                if (form.assigned_to && data) {
                    await supabase.from('notifications').insert({
                        user_id: form.assigned_to,
                        type: 'new_task',
                        message: `You were assigned: ${form.title.trim()}`,
                        link: `/tasks/${data.id}`,
                        is_read: false,
                    });

                    const project = projects.find(p => p.id === form.project_id);

                    await notifyTaskAssigned(
                        form.assigned_to,
                        form.title.trim(),
                        data.id,
                        form.project_id
                    );

                    if (project) {
                        await notifyTeamNewTask(
                            project.team_id,
                            form.title.trim(),
                            data.id,
                            form.project_id,
                            user.id
                        );
                    }
                }
                navigate(form.project_id ? `/projects/${form.project_id}` : '/projects');
            }
        } catch (err: any) {
            setError(err.message || (isEditMode ? 'Failed to update task.' : 'Failed to create task.'));
        } finally {
            setIsCreating(false);
        }
    }

    return {
        isEditMode,
        defaultProjectName: isEditMode ? loadedProjectName : defaultProjectName,
        projects,
        members,
        isLoading,
        isCreating,
        error,
        permissionDenied,
        form,
        setForm,
        handleSubmit,
        navigate,
        isLeaderOfAny,
        projectDueDate,
    };
}