import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthContext } from '../context/AuthContext';
import { getTaskById, updateTask, deleteTask, getTaskComments, addTaskComment } from '../services/taskService';
import { getUsersByIds } from '../services/userService';
import { notifyStatusChanged } from '../services/notificationService';
import { TOAST_DURATION } from '../constants/taskDetail';
import type { TaskStatus, TaskPriority } from '../types/task';


export type TaskDetailRow = {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  project_id: string;
  assigned_to: string | null;
  due_date: string | null;
  projects: { id: string; name: string; team_id: string; due_date: string | null; status: string | null } | null;
};

export type CommentView = {
  id: string;
  user_id: string;
  content: string;
  created_at: string;
  authorName: string;
};

export interface Toast {
  id: string;
  message: string;
  previousStatus: TaskStatus;
}

export function useTaskDetailData(id: string | undefined) {
  const navigate = useNavigate();
  const { user, isLeaderOf, loading: authLoading } = useAuthContext();

  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [task, setTask] = useState<TaskDetailRow | null>(null);
  const [assigneeName, setAssigneeName] = useState('Unassigned');
  const [comments, setComments] = useState<CommentView[]>([]);
  const [commentInput, setCommentInput] = useState('');
  const [commentError, setCommentError] = useState('');
  const [commentSubmitting, setCommentSubmitting] = useState(false);
  const [toast, setToast] = useState<Toast | null>(null);

  useEffect(() => {
    if (authLoading) return;
    if (!user) { navigate('/login', { replace: true }); return; }

    let cancelled = false;

    async function loadTaskPage() {
      setLoading(true);
      setErrorMsg('');

      try {
        const taskData = await getTaskById(id!);
        if (!taskData) {
          if (!cancelled) { setErrorMsg('Task not found.'); setLoading(false); }
          return;
        }

        const typedTask = taskData as unknown as TaskDetailRow;

        let assignee = 'Unassigned';
        if (typedTask.assigned_to) {
          const assigneeData = await getUsersByIds([typedTask.assigned_to]);
          if (assigneeData && assigneeData.length > 0) {
            const a = assigneeData[0];
            assignee = a.full_name ?? a.email;
          }
        }

        const rawComments = await getTaskComments(typedTask.id);
        const authorIds = [...new Set(rawComments.map((c: any) => c.user_id))] as string[];
        const authorMap = new Map<string, string>();

        if (authorIds.length > 0) {
          const usersData = await getUsersByIds(authorIds);
          (usersData ?? []).forEach((u: any) => authorMap.set(u.id, u.full_name ?? u.email));
        }

        if (!cancelled) {
          setTask(typedTask);
          setAssigneeName(assignee);
          setComments(rawComments.map((c: any) => ({
            id: c.id, user_id: c.user_id, content: c.content, created_at: c.created_at,
            authorName: authorMap.get(c.user_id) ?? 'Unknown',
          })));
          setLoading(false);
        }
      } catch (err: any) {
        if (!cancelled) { setErrorMsg(err.message || 'Error loading task.'); setLoading(false); }
      }
    }

    void loadTaskPage();
    return () => { cancelled = true; };
  }, [id, authLoading, user, navigate]);

  const teamId = task?.projects?.team_id ?? null;
  const isLeader = teamId ? isLeaderOf(teamId) : false;
  const canManage = isLeader;
  const isProjectLocked = useMemo(() => {
    if (!task?.projects) return false;
    if (task.projects.status === 'completed') return true;
    if (!task.projects.due_date) return false;
    return new Date(task.projects.due_date) < new Date();
  }, [task]);

  const readOnlyReason = useMemo(() => {
    if (!task?.projects || !isProjectLocked) return '';
    if (task.projects.status === 'completed') return 'This task is read-only because the project is marked complete.';
    return 'This task is read-only because the project due date has passed.';
  }, [task, isProjectLocked]);

  const canUpdateStatus = useMemo(() => {
    if (!user || !task) return false;
    if (isProjectLocked) return false;
    if (user.role === 'instructor') return false;
    return task.assigned_to === user.id;
  }, [user, task, isProjectLocked]);

  const canAddComment = useMemo(() => {
    if (!user || !task) return false;
    return !isProjectLocked;
  }, [user, task, isProjectLocked]);

  async function handleStatusChange(newStatus: TaskStatus) {
    if (!task || !canUpdateStatus || newStatus === task.status) return;
    const previousStatus = task.status;
    setTask(prev => prev ? { ...prev, status: newStatus } : prev);

    try {
      await updateTask(task.id, { status: newStatus });
      const teamId = task.projects?.team_id ?? null;
      if (teamId && user) {
        await notifyStatusChanged(
          teamId,
          user.full_name ?? user.email,
          task.title,
          task.id,
          newStatus,
          user.id
        );
      }
      const toastId = Date.now().toString();
      setToast({ id: toastId, message: `Marked as ${newStatus.replace('_', ' ')}`, previousStatus });
      setTimeout(() => setToast(prev => prev?.id === toastId ? null : prev), TOAST_DURATION);
    } catch {
      setTask(prev => prev ? { ...prev, status: previousStatus } : prev);
      setErrorMsg('Failed to update status.');
    }
  }

  async function handleUndo() {
    if (!toast || !task) return;
    const prev = toast.previousStatus;
    setToast(null);
    setTask(t => t ? { ...t, status: prev } : t);
    try {
      await updateTask(task.id, { status: prev });
    } catch {
      setErrorMsg('Failed to undo status change.');
    }
  }

  async function reloadComments(taskId: string) {
    const rawComments = await getTaskComments(taskId);
    const authorIds = [...new Set(rawComments.map((c: any) => c.user_id))] as string[];
    const authorMap = new Map<string, string>();

    if (authorIds.length > 0) {
      const usersData = await getUsersByIds(authorIds);
      (usersData ?? []).forEach((u: any) => authorMap.set(u.id, u.full_name ?? u.email));
    }

    setComments(rawComments.map((c: any) => ({
      id: c.id, user_id: c.user_id, content: c.content, created_at: c.created_at,
      authorName: authorMap.get(c.user_id) ?? 'Unknown',
    })));
  }

  async function handleAddComment(e: FormEvent) {
    e.preventDefault();
    if (!task || !user || !canAddComment) return;
    const trimmed = commentInput.trim();
    if (!trimmed) { setCommentError('Comment cannot be empty.'); return; }

    setCommentError('');
    setCommentSubmitting(true);

    try {
      await addTaskComment({ task_id: task.id, user_id: user.id, content: trimmed });
      await reloadComments(task.id);
      setCommentInput('');
    } catch {
      setErrorMsg('Failed to add comment.');
    } finally {
      setCommentSubmitting(false);
    }
  }

  async function handleDeleteTask() {
    if (!task || !canManage) return;
    if (!window.confirm('Delete this task? This cannot be undone.')) return;
    try {
      await deleteTask(task.id);
      navigate(`/projects/${task.project_id}`, { replace: true });
    } catch {
      setErrorMsg('Failed to delete task.');
    }
  }

  return {
    loading: loading || authLoading,
    errorMsg,
    task,
    assigneeName,
    comments,
    commentInput,
    setCommentInput,
    commentError,
    commentSubmitting,
    toast,
    setToast,
    canManage,
    canAddComment,
    canUpdateStatus,
    isProjectLocked,
    readOnlyReason,
    handleStatusChange,
    handleUndo,
    handleAddComment,
    handleDeleteTask,
    user
  };
}
