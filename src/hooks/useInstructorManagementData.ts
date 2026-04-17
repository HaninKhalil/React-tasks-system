import { useEffect, useMemo, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { useAuthContext } from '../context/AuthContext';
import type { Task } from '../types/task';
import type { AppUser } from '../types/auth';
import type { AccountRequest } from '../types/accountRequest';
import {
  fetchAllAccountRequests,
  approveAccountRequest,
  rejectAccountRequest,
  createUserDirectly,
} from '../services/accountRequestService';

export interface ProjectSummary {
  id: string;
  name: string;
  description: string | null;
  teamId: string;
  teamName: string;
  createdBy: string | null;
  teamMembers: AppUser[];
  totalTasks: number;
  completedTasks: number;
  inProgressTasks: number;
  todoTasks: number;
}

export function useInstructorManagementData() {
  const { user, loading } = useAuthContext();

  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [accountRequests, setAccountRequests] = useState<AccountRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [approvalAction, setApprovalAction] = useState<string | null>(null);
  const [totalMembersCount, setTotalMembersCount] = useState(0);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newUserForm, setNewUserForm] = useState({ full_name: '', email: '', role: 'student' });
  const [createLoading, setCreateLoading] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  async function handleCreateUser() {
    if (!newUserForm.full_name || !newUserForm.email) return;
    setCreateLoading(true);
    setCreateError(null);

    const { error } = await createUserDirectly(
      newUserForm.email,
      newUserForm.full_name,
      newUserForm.role
    );

    if (error) {
      setCreateError(error.message);
      setCreateLoading(false);
      return;
    }

    setShowAddModal(false);
    setNewUserForm({ full_name: '', email: '', role: 'student' });
    setCreateLoading(false);
    alert(`Account created and invite email sent to ${newUserForm.email}`);
  }

  useEffect(() => {
    async function loadData() {
      if (!user) return;

      if (user.role !== 'instructor') {
        setError('You do not have permission to access this page.');
        setIsLoading(false);
        return;
      }

      try {
        const { data: requestsData, error: requestsError } = await fetchAllAccountRequests();
        if (requestsError) throw requestsError;
        setAccountRequests(requestsData ?? []);

        const { count: usersCount } = await supabase
          .from('users')
          .select('*', { count: 'exact', head: true })
          .eq('role', 'student');

        if (usersCount !== null) setTotalMembersCount(usersCount);

        const { data: projectsData, error: projectsError } = await supabase
          .from('projects')
          .select('id, name, description, team_id, created_by, teams(name)');

        if (projectsError) throw projectsError;
        if (!projectsData?.length) { setProjects([]); setIsLoading(false); return; }

        const projectResults: ProjectSummary[] = [];

        for (const p of projectsData) {
          const projectId = p.id as string;
          const teamId = p.team_id as string;
          const teamName = (p as any).teams?.name ?? teamId;

          const { data: tasksData } = await supabase
            .from('tasks')
            .select('id, status')
            .eq('project_id', projectId);

          const { data: memberRows } = await supabase
            .from('team_members')
            .select('user_id')
            .eq('team_id', teamId);

          const userIds = (memberRows ?? []).map((m: any) => m.user_id);
          let trimmedUsers: AppUser[] = [];

          if (userIds.length > 0) {
            const { data: usersData } = await supabase
              .from('users')
              .select('id, full_name, email, role, avatar, created_at')
              .in('id', userIds);
            trimmedUsers = (usersData as AppUser[]) ?? [];
          }

          const byStatus: Record<string, number> = { todo: 0, in_progress: 0, done: 0 };
          (tasksData as Task[] ?? []).forEach(task => {
            const s = task.status ?? 'todo'; byStatus[s] = (byStatus[s] ?? 0) + 1;
          });

          projectResults.push({
            id: projectId,
            name: (p.name as string || '').trim(),
            description: p.description ? (p.description as string).trim() : null,
            teamId,
            teamName: typeof teamName === 'string' ? teamName.trim() : teamName,
            createdBy: p.created_by as string | null,
            teamMembers: trimmedUsers,
            totalTasks: (tasksData ?? []).length,
            completedTasks: byStatus.done,
            inProgressTasks: byStatus.in_progress,
            todoTasks: byStatus.todo,
          });
        }

        setProjects(projectResults);
      } catch {
        setError('Failed to load instructor data.');
      } finally {
        setIsLoading(false);
      }
    }

    if (!loading) loadData();
  }, [loading, user]);

  const pendingRequests = accountRequests.filter(r => r.status === 'pending');

  async function handleApproveRequest(request: AccountRequest) {
    setApprovalAction(request.id);
    try {
      const { error: statusError } = await approveAccountRequest(request.id);
      if (statusError) throw new Error(statusError.message);
      setAccountRequests(prev =>
        prev.map(r => r.id === request.id ? { ...r, status: 'approved' } : r)
      );
    } catch (err) {
      alert(`Failed to approve request: ${err instanceof Error ? err.message : 'Unknown error'}`);
    } finally {
      setApprovalAction(null);
    }
  }

  async function handleRejectRequest(requestId: string) {
    setApprovalAction(requestId);
    try {
      const { error } = await rejectAccountRequest(requestId);
      if (error) throw new Error(error.message);
      setAccountRequests(prev =>
        prev.map(r => r.id === requestId ? { ...r, status: 'rejected' } : r)
      );
    } catch (err) {
      alert(`Failed to reject request: ${err instanceof Error ? err.message : 'Unknown error'}`);
    } finally {
      setApprovalAction(null);
    }
  }

  const overallStats = useMemo(() => {
    const projectCount = projects.length;
    const teamCount = new Set(projects.map(p => p.teamId)).size;
    const memberSet = new Set(projects.flatMap(p => p.teamMembers.map(m => m.id)));
    const taskCount = projects.reduce((sum, p) => sum + p.totalTasks, 0);
    const doneCount = projects.reduce((sum, p) => sum + p.completedTasks, 0);
    return {
      projectCount,
      teamCount,
      memberCount: memberSet.size,
      taskCount,
      taskDonePercent: taskCount === 0 ? 0 : Math.round((doneCount / taskCount) * 100),
    };
  }, [projects]);

  return {
    projects,
    accountRequests,
    isLoading,
    error,
    approvalAction,
    totalMembersCount,
    showAddModal,
    setShowAddModal,
    newUserForm,
    setNewUserForm,
    createLoading,
    createError,
    setCreateError,
    handleCreateUser,
    pendingRequests,
    handleApproveRequest,
    handleRejectRequest,
    overallStats,
    loading
  };
}
