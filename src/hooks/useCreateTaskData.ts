import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuthContext } from '../context/AuthContext';
import { getProjectsByTeamIds } from '../services/projectService';
import { getTeamMembers } from '../services/teamService';
import { getUsersByIds } from '../services/userService';
import { createTask } from '../services/taskService';
import { supabase } from '../lib/supabaseClient';
import { notifyTaskAssigned, notifyTeamNewTask } from '../services/notificationService';

export interface Project {
    id: string;
    name: string;
    team_id: string;
}

export interface Member {
    id: string;
    full_name: string | null;
    email: string;
}

export function useCreateTaskData() {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const { user, isLeaderOfAny, memberships } = useAuthContext();

    const defaultProjectId = searchParams.get('project') ?? '';
    const defaultProjectName = searchParams.get('name') ?? '';

    const [projects, setProjects] = useState<Project[]>([]);
    const [members, setMembers] = useState<Member[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isCreating, setIsCreating] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [form, setForm] = useState({
        title: '',
        description: '',
        project_id: defaultProjectId,
        assigned_to: '',
        due_date: '',
    });

    useEffect(() => {
        async function load() {
            if (!user || !isLeaderOfAny) {
                setIsLoading(false);
                return;
            }

            const leaderTeamIds = memberships
                .filter(m => m.team_role === 'leader')
                .map(m => m.team_id);

            try {
                const projectsData = await getProjectsByTeamIds(leaderTeamIds);
                setProjects((projectsData as Project[]) ?? []);
            } catch (err) {
                console.error(err);
            } finally {
                setIsLoading(false);
            }
        }

        load();
    }, [user, isLeaderOfAny, memberships]);

    useEffect(() => {
        async function loadMembers() {
            if (!form.project_id) { setMembers([]); return; }

            const project = projects.find(p => p.id === form.project_id);
            if (!project) return;

            try {
                const memberRows = await getTeamMembers(project.team_id);
                const userIds = (memberRows ?? []).map((m: any) => m.user_id);
                if (!userIds.length) { setMembers([]); return; }

                const usersData = await getUsersByIds(userIds);
                setMembers((usersData as Member[]) ?? []);
                setForm(prev => ({ ...prev, assigned_to: '' }));
            } catch (err) {
                console.error(err);
            }
        }

        loadMembers();
    }, [form.project_id, projects]);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (!user || !form.project_id || !form.title.trim()) return;

        setIsCreating(true);
        setError(null);

        try {
            const data = await createTask({
                title: form.title.trim(),
                description: form.description.trim() || null,
                project_id: form.project_id,
                assigned_to: form.assigned_to || null,
                due_date: form.due_date || null,
                status: 'todo',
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

                if (form.assigned_to) {
                    await notifyTaskAssigned(
                        form.assigned_to,
                        form.title.trim(),
                        data.id,
                        form.project_id
                    );
                }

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
        } catch (err: any) {
             setError(err.message || 'Failed to create task. Please try again.');
        } finally {
            setIsCreating(false);
        }
    }

    return {
        defaultProjectName,
        projects,
        members,
        isLoading,
        isCreating,
        error,
        form,
        setForm,
        handleSubmit,
        navigate,
        isLeaderOfAny
    };
}
