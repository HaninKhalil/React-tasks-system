import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthContext } from '../context/AuthContext';
import { getLogsForEntity } from '../services/activityLogService';
import { getProjectById } from '../services/projectService';
import { getTasksByProjectId } from '../services/taskService';
import { getTeamMembers } from '../services/teamService';
import { getUsersByIds } from '../services/userService';
import { getInitials } from '../utils/taskUtils';
import type { TaskStatus, TaskPriority } from '../types/task';

export type ProjectRow = {
  id: string;
  name: string;
  description: string | null;
  team_id: string;
  due_date: string | null;
  status: string;
};

export type TaskCard = {
  id: string;
  title: string;
  status: TaskStatus;
  priority: TaskPriority;
  assigneeName: string;
  assignee_id: string | null;
  due_date: string | null;
  _weekLabel?: string;
};

export type TeamMemberCard = {
  id: string;
  full_name: string | null;
  email: string;
  team_role: string;
  avatar: string | null;
};

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function groupByWeek(tasks: TaskCard[]): { label: string; tasks: TaskCard[] }[] {
  const withDate = tasks.filter(t => t.due_date);
  const noDate = tasks.filter(t => !t.due_date);
  const map = new Map<string, TaskCard[]>();

  withDate.forEach(t => {
    const d = new Date(t.due_date!);
    const day = d.getDay();
    const monday = new Date(d);
    monday.setDate(d.getDate() - (day === 0 ? 6 : day - 1));
    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);

    const fmt = (d: Date) => `${d.getDate()} ${MONTHS[d.getMonth()]}`;
    const key = `${monday.getFullYear()}-${String(monday.getMonth() + 1).padStart(2, '0')}-${String(monday.getDate()).padStart(2, '0')}`;
    const label = `${fmt(monday)} – ${fmt(sunday)}`;

    if (!map.has(key)) map.set(key, []);
    map.get(key)!.push({ ...t, _weekLabel: label });
  });

  const sorted = [...map.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([, tasks]) => ({
      label: tasks[0]._weekLabel!, tasks,
    }));

  if (noDate.length > 0) sorted.push({ label: 'No due date', tasks: noDate });
  return sorted;
}

export function isOverdue(task: TaskCard) {
  if (!task.due_date || task.status === 'done') return false;
  return new Date(task.due_date) < new Date();
}


export { getInitials };

export function useProjectDetailData(id: string | undefined) {
  const navigate = useNavigate();
  const { user, isLeaderOf, loading: authLoading } = useAuthContext();

  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [project, setProject] = useState<ProjectRow | null>(null);
  const [rawTasks, setRawTasks] = useState<TaskCard[]>([]);
  const [teamMembers, setTeamMembers] = useState<TeamMemberCard[]>([]);
  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(null);
  const [completedAt, setCompletedAt] = useState<string | null>(null);

  useEffect(() => {
    if (!id || authLoading) return;
    if (!user) { navigate('/login', { replace: true }); return; }

    let cancelled = false;

    async function loadPage() {
      setLoading(true);
      setErrorMsg('');

      try {
        const projectData = await getProjectById(id!);
        if (!projectData) throw new Error('Project not found.');

        const isInstructor = user!.role === 'instructor';
        const membersData = await getTeamMembers(projectData.team_id);

        if (!isInstructor) {
          const isUserInTeam = membersData.some((m: any) => m.user_id === user!.id);
          if (!isUserInTeam) {
            navigate('/dashboard', { replace: true });
            return;
          }
        }

        const taskRows = await getTasksByProjectId(id!);
        let logs: any[] = [];
        try {
          logs = await getLogsForEntity('project', id!);
        } catch {
          logs = [];
        }
        const safeTaskRows = (taskRows ?? []) as any[];
        const assigneeIds = [...new Set(safeTaskRows.map((t: any) => t.assigned_to).filter(Boolean))] as string[];
        const assigneeMap = new Map<string, string>();

        if (assigneeIds.length > 0) {
          const usersData = await getUsersByIds(assigneeIds);
          (usersData ?? []).forEach((u: any) => assigneeMap.set(u.id, u.full_name ?? u.email));
        }

        const taskCards: TaskCard[] = safeTaskRows.map((t: any) => ({
          id: t.id,
          title: t.title,
          status: t.status as TaskStatus,
          priority: (t.priority ?? 'medium') as TaskPriority,
          assigneeName: t.assigned_to ? assigneeMap.get(t.assigned_to) ?? 'Unknown' : 'Unassigned',
          assignee_id: t.assigned_to ?? null,
          due_date: t.due_date ?? null,
        }));

        const memberCards: TeamMemberCard[] = (membersData ?? []).map((m: any) => ({
          id: m.user_id,
          full_name: m.users?.full_name ?? null,
          email: m.users?.email ?? '',
          team_role: m.team_role,
          avatar: m.users?.avatar ?? null,
        }));

        const latestCompletionLog = (logs ?? []).find((log: any) =>
          log.action_type === 'PROJECT_COMPLETED' || (log.action_type === 'PROJECT_STATUS_CHANGED' && log.new_value === 'completed')
        );

        if (!cancelled) {
          setProject(projectData as ProjectRow);
          setRawTasks(taskCards);
          setTeamMembers(memberCards);
          setCompletedAt(latestCompletionLog?.created_at ?? null);
          setLoading(false);
        }
      } catch (err: any) {
        if (!cancelled) { setErrorMsg(err.message || 'Error loading project.'); setLoading(false); }
      }
    }

    void loadPage();
    return () => { cancelled = true; };
  }, [id, authLoading, user, navigate]);

  const canManage = project ? (isLeaderOf(project.team_id) || user?.role === 'instructor') : false;
  const isLeader = project ? isLeaderOf(project.team_id) : false;

  const tasks = useMemo(() => {
    if (!user) return [];
    if (user.role === 'instructor' || isLeader) return rawTasks;
    return rawTasks.filter(t => t.assignee_id === user.id);
  }, [rawTasks, user, isLeader]);

  const filteredTasks = useMemo(() => {
    if (!selectedMemberId) return tasks;
    return tasks.filter(t => t.assignee_id === selectedMemberId);
  }, [tasks, selectedMemberId]);

  const grouped = useMemo(() => groupByWeek(filteredTasks), [filteredTasks]);

  const done = tasks.filter(t => t.status === 'done').length;
  const total = tasks.length;
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
  const overdue = tasks.filter(isOverdue).length;

  return {
    loading: loading || authLoading,
    errorMsg,
    project,
    setProject,
    teamMembers,
    selectedMemberId,
    setSelectedMemberId,
    canManage,
    isLeader,
    tasks,
    filteredTasks,
    grouped,
    done,
    total,
    pct,
    overdue,
    completedAt,
    user,
  };
}
