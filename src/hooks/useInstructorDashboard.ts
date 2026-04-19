import { useEffect, useState } from 'react';
import {
    fetchAllProjects,
    fetchAllTeams,
    fetchAllStudents,
    fetchAllMemberActivity,
} from '../services/instructorDashboardService';
import {
    fetchUserNotifications,
    markNotificationRead,
    markAllNotificationsRead,
} from '../services/dashboardService';
import type { Notification } from '../types/notification';

interface ProjectWithTasks {
    id: string;
    name: string;
    team_id: string;
    tasks: { id: string; status: string }[];
}

export function useInstructorDashboard(userId: string) {
    const [allProjects, setAllProjects] = useState<ProjectWithTasks[]>([]);
    const [projects, setProjects] = useState<ProjectWithTasks[]>([]);
    const [teams, setTeams] = useState<{ id: string; name: string }[]>([]);
    const [students, setStudents] = useState<any[]>([]);
    const [memberActivity, setMemberActivity] = useState<any[]>([]);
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

        const [projectsRes, teamsRes, studentsRes, membersRes, notifsRes] =
            await Promise.all([
                fetchAllProjects(userId),
                fetchAllTeams(userId),
                fetchAllStudents(),
                fetchAllMemberActivity(userId),
                fetchUserNotifications(userId),
            ]);

        const all = (projectsRes.data as ProjectWithTasks[]) ?? [];
        setAllProjects(all);
        setProjects(all.slice(0, 4));
        setTeams(teamsRes.data ?? []);
        setStudents(studentsRes.data ?? []);
        setMemberActivity(membersRes.data ?? []);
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

    const allTasks = allProjects.flatMap(p => p.tasks);
    const totalTasks = allTasks.length;
    const doneTasks = allTasks.filter(t => t.status === 'done').length;
    const inProgTasks = allTasks.filter(t => t.status === 'in_progress').length;
    const todoTasks = allTasks.filter(t => t.status === 'todo').length;
    const avgCompletion = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;
    const unreadCount = notifications.filter(n => !n.is_read).length;

    return {
        projects,
        allProjects,
        teams, students, memberActivity,
        notifications, unreadCount,
        totalTasks, doneTasks, inProgTasks, todoTasks, avgCompletion,
        loading, error,
        readNotification, readAll, reload: loadAll,
    };
}