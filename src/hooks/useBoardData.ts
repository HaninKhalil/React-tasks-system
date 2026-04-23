import { useState, useEffect, useMemo, useCallback } from 'react';
import { useAuthContext } from '../context/AuthContext';
import { getAuthorizedProjects, getProjectsByTeamIds } from '../services/projectService';
import { getUserTeamMemberships } from '../services/teamService';
import { getTasksByProjectIds } from '../services/taskService';
import { getUsersByIds } from '../services/userService';
import { isRunningProject } from '../utils/projectFilters';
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
    const [projectOptions, setProjectOptions] = useState<{ id: string; name: string }[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [filterType, setFilterType] = useState<FilterKey>('all');
    const [selectedProject, setSelectedProject] = useState<string>('all');
    const [selectedStatus, setSelectedStatus] = useState<string>('all');
    const [searchQuery, setSearchQuery] = useState<string>('');
    const [isUpdating, setIsUpdating] = useState(false);

    const loadTasks = useCallback(async () => {
        if (!user) return;

        setIsLoading(true);
        setError(null);

        try {
            let projectIds: string[] = [];
            let projectMap = new Map<string, string>();

            if (user.role === 'instructor') {
                const projectsData = await getAuthorizedProjects(user.id);
                if (!projectsData?.length) {
                    setTasks([]);
                    setProjectOptions([]);
                    setIsLoading(false);
                    return;
                }
                const runningProjects = projectsData.filter((p: any) => isRunningProject(p));
                projectIds = runningProjects.map((p: any) => p.id);
                projectMap = new Map(runningProjects.map((p: any) => [p.id, p.name]));
                setProjectOptions(
                    runningProjects.map((p: any) => ({ id: p.id, name: p.name }))
                );
            } else {
                const memberRows = await getUserTeamMemberships(user.id);
                if (!memberRows?.length) {
                    setTasks([]);
                    setProjectOptions([]);
                    setIsLoading(false);
                    return;
                }

                const teamIds = memberRows.map(r => r.team_id);
                const projectsData = await getProjectsByTeamIds(teamIds);

                if (!projectsData?.length) {
                    setTasks([]);
                    setProjectOptions([]);
                    setIsLoading(false);
                    return;
                }

                const runningProjects = projectsData.filter((p: any) => isRunningProject(p));
                projectIds = runningProjects.map((p: any) => p.id);
                projectMap = new Map(runningProjects.map((p: any) => [p.id, p.name]));
                setProjectOptions(
                    runningProjects.map((p: any) => ({ id: p.id, name: p.name }))
                );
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
    }, [user]);

    useEffect(() => {
        loadTasks();
    }, [loadTasks]);


    useEffect(() => {
        if (user?.role !== 'instructor' && searchParams.get('filter') === 'me') {
            setFilterType('assigned_to_me');
        }
    }, [searchParams, user?.role]);

    const filteredTasks = useMemo(() => {
        let result = tasks;

        if (filterType === 'assigned_to_me') result = result.filter(t => t.assigned_to === user?.id);
        if (filterType === 'assigned_to_others') result = result.filter(t => t.assigned_to && t.assigned_to !== user?.id);

        if (selectedProject !== 'all') {
            result = result.filter(t => t.project_id === selectedProject);
        }

        if (selectedStatus === 'overdue') {
            result = result.filter(t => t.due_date && new Date(t.due_date) < new Date() && t.status !== 'done');
        } else if (selectedStatus !== 'all') {
            result = result.filter(t => t.status === selectedStatus);
        }

        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            result = result.filter(t =>
                t.title.toLowerCase().includes(query) ||
                (t.description && t.description.toLowerCase().includes(query))
            );
        }

        return result;
    }, [tasks, filterType, selectedProject, selectedStatus, searchQuery, user?.id]);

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

        let overdue = 0;
        const usersCount: Record<string, number> = {};
        filteredTasks.forEach(t => {
            if (t.due_date && new Date(t.due_date) < new Date() && t.status !== 'done') {
                overdue++;
            }
            if (t.assignee_name) {
                usersCount[t.assignee_name] = (usersCount[t.assignee_name] || 0) + 1;
            }
        });

        return { total, completed, inProgress, percentage, overdue, usersCount };
    }, [filteredTasks]);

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
        searchQuery,
        setSearchQuery,
        isLoading,
        isUpdating,
        setIsUpdating,
        error,
        user,
        loadTasks,
        setTasks
    };
}
