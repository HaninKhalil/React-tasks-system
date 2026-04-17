import { useState, useEffect, useMemo } from 'react';
import { useAuthContext } from '../context/AuthContext';
import { getAllProjects, getProjectsByTeamIds } from '../services/projectService';
import { getUserTeamMemberships } from '../services/teamService';
import { getTasksByProjectIds } from '../services/taskService';
import { getUsersByIds } from '../services/userService';
import type { TaskStatus } from '../types/task';
import { useSearchParams } from 'react-router-dom';
export interface TaskWithDetails {
    id: string;
    title: string;
    description: string | null;
    status: TaskStatus;
    project_id: string;
    project_name: string;
    assigned_to: string | null;
    assignee_name: string | null;
    due_date: string | null;
    created_at: string;
}

export type FilterKey = 'all' | 'assigned_to_me' | 'assigned_to_others';

export function useBoardData() {
    const { user } = useAuthContext();
    const [searchParams] = useSearchParams();
    const [tasks, setTasks] = useState<TaskWithDetails[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [filterType, setFilterType] = useState<FilterKey>('all');
    const [selectedProject, setSelectedProject] = useState<string>('all');
    const [selectedStatus, setSelectedStatus] = useState<string>('all');

    useEffect(() => {
        async function loadTasks() {
            if (!user) return;

            setIsLoading(true);
            setError(null);

            try {
                let projectIds: string[] = [];
                let projectMap = new Map<string, string>();

                if (user.role === 'instructor') {
                    const projectsData = await getAllProjects();
                    if (!projectsData?.length) {
                        setTasks([]);
                        setIsLoading(false);
                        return;
                    }
                    projectIds = projectsData.map((p: any) => p.id);
                    projectMap = new Map(projectsData.map((p: any) => [p.id, p.name]));
                } else {
                    const memberRows = await getUserTeamMemberships(user.id);
                    if (!memberRows?.length) {
                        setTasks([]);
                        setIsLoading(false);
                        return;
                    }

                    const teamIds = memberRows.map(r => r.team_id);
                    const projectsData = await getProjectsByTeamIds(teamIds);

                    if (!projectsData?.length) {
                        setTasks([]);
                        setIsLoading(false);
                        return;
                    }

                    projectIds = projectsData.map((p: any) => p.id);
                    projectMap = new Map(projectsData.map((p: any) => [p.id, p.name]));
                }

                const tasksData = await getTasksByProjectIds(projectIds);
                if (!tasksData) throw new Error('Unable to load tasks.');

                const assigneeIds = [
                    ...new Set((tasksData as any[]).map(t => t.assigned_to).filter(Boolean)),
                ];

                let usersMap = new Map<string, string>();
                if (assigneeIds.length > 0) {
                    const usersData = await getUsersByIds(assigneeIds);
                    if (usersData) {
                        usersMap = new Map(usersData.map((u: any) => [u.id, u.full_name || u.id]));
                    }
                }

                const enrichedTasks: TaskWithDetails[] = (tasksData as any[]).map(task => ({
                    ...task,
                    project_name: projectMap.get(task.project_id) || 'Unknown Project',
                    assignee_name: task.assigned_to ? usersMap.get(task.assigned_to) : null,
                }));

                setTasks(enrichedTasks);
            } catch (err: any) {
                setError(err.message || 'Unexpected error loading tasks.');
            } finally {
                setIsLoading(false);
            }
        }

        loadTasks();
    }, [user]);

    
    useEffect(() => {
        if (searchParams.get('filter') === 'me') {
            setFilterType('assigned_to_me');
        }
    }, [searchParams]);

    const filteredTasks = useMemo(() => {
        let result = tasks;

        if (filterType === 'assigned_to_me') result = result.filter(t => t.assigned_to === user?.id);
        if (filterType === 'assigned_to_others') result = result.filter(t => t.assigned_to && t.assigned_to !== user?.id);
        
        if (selectedProject !== 'all') {
            result = result.filter(t => t.project_id === selectedProject);
        }

        if (selectedStatus !== 'all') {
            result = result.filter(t => t.status === selectedStatus);
        }

        return result;
    }, [tasks, filterType, selectedProject, selectedStatus, user?.id]);

    const tasksByStatus = useMemo(() => {
        const grouped: Record<TaskStatus, TaskWithDetails[]> = { todo: [], in_progress: [], done: [] };
        filteredTasks.forEach(task => { grouped[task.status]?.push(task); });
        return grouped;
    }, [filteredTasks]);

    const progressStats = useMemo(() => {
        const total = filteredTasks.length;
        const completed = filteredTasks.filter(t => t.status === 'done').length;
        const inProgress = filteredTasks.filter(t => t.status === 'in_progress').length;
        const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
        return { total, completed, inProgress, percentage };
    }, [filteredTasks]);

    const projectOptions = useMemo(() => {
        const map = new Map<string, string>();
        tasks.forEach(t => map.set(t.project_id, t.project_name));
        return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
    }, [tasks]);

    return {
        tasks,
        filteredTasks,
        tasksByStatus,
        progressStats,
        projectOptions,
        filterType,
        setFilterType,
        selectedProject,
        setSelectedProject,
        selectedStatus,
        setSelectedStatus,
        isLoading,
        error,
        user
    };
}
