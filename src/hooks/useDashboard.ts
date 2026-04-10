import { useEffect, useState } from 'react';
import { fetchStudentTasks, fetchStudentProjects, fetchUserNotifications, markNotificationRead, markAllNotificationsRead } from '../services/dashboardService';
import type { Task } from '../types/task';
import type { Notification } from '../types/notification';

interface ProjectWithProgress {
    id: string;
    name: string;
    team_id: string;
    created_at: string;
    description: string | null;
    created_by: string | null;
    tasks: { id: string; status: string }[];
}

export function useStudentDashboard(userId: string) {
    const [allTasks, setAllTasks] = useState<Task[]>([]);
    const [projects, setProjects] = useState<ProjectWithProgress[]>([]);
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!userId) return;
        loadAll();
    }, [userId]);

    async function loadAll() {
        setLoading(true);
        setError(null);

        const [tasksRes, projectsRes, notifsRes] = await Promise.all([
            fetchStudentTasks(userId),
            fetchStudentProjects(userId),
            fetchUserNotifications(userId),
        ]);

        if (tasksRes.error) setError('Failed to load tasks.');
        if (projectsRes.error) setError('Failed to load projects.');

        setAllTasks(tasksRes.data ?? []);
        setProjects((projectsRes.data as ProjectWithProgress[]) ?? []);
        setNotifications(notifsRes.data ?? []);
        setLoading(false);
    }

    async function readNotification(id: string) {
        await markNotificationRead(id);
        setNotifications(prev => prev.filter(n => n.id !== id));
    }

    async function readAll() {
        await markAllNotificationsRead(userId);
        setNotifications([]);
    }

    const pendingTasks = allTasks.filter(t => t.status !== 'done');
    const recentTasks = [...pendingTasks]
        .sort((a, b) => (a.due_date ?? '9999') > (b.due_date ?? '9999') ? 1 : -1)
        .slice(0, 5);
    const previewProjects = projects.slice(0, 3);
    const unreadCount = notifications.length;

    return {
        tasks: recentTasks,
        allTasks,
        projects: previewProjects,
        allProjectsCount: projects.length,
        notifications,
        unreadCount,
        loading, error,
        readNotification, readAll, reload: loadAll,
    };
}