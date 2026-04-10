import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import { useAuthContext } from '../context/AuthContext';
import { CheckCircle, Clock, Circle, ArrowLeft, Pencil, Trash2, Send } from 'lucide-react';
import styles from '../styles/TaskDetail.module.css';
import { notifyStatusChanged } from '../services/notificationService';

type TaskStatus = 'todo' | 'in_progress' | 'done';

type TaskDetailRow = {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  project_id: string;
  assigned_to: string | null;
  projects: { id: string; name: string; team_id: string } | null;
};

type CommentRow = {
  id: string;
  task_id: string;
  user_id: string;
  content: string;
  created_at: string;
};

type CommentView = {
  id: string;
  user_id: string;
  content: string;
  created_at: string;
  authorName: string;
};

interface Toast {
  id: string;
  message: string;
  previousStatus: TaskStatus;
}

const STATUS_OPTIONS: {
  value: TaskStatus;
  label: string;
  icon: React.ReactNode;
  color: string;
  bg: string;
  border: string;
}[] = [
    { value: 'todo', label: 'Todo', icon: <Circle size={15} />, color: '#6C3EB6', bg: 'rgba(108,62,182,0.08)', border: 'rgba(108,62,182,0.25)' },
    { value: 'in_progress', label: 'In progress', icon: <Clock size={15} />, color: '#92400E', bg: 'rgba(245,158,11,0.1)', border: 'rgba(245,158,11,0.35)' },
    { value: 'done', label: 'Done', icon: <CheckCircle size={15} />, color: '#1a7a52', bg: 'rgba(62,213,152,0.1)', border: 'rgba(62,213,152,0.35)' },
  ];

export default function TaskDetail() {
  const { id } = useParams();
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

      const { data: taskData, error: taskError } = await supabase
        .from('tasks')
        .select('id, title, description, status, project_id, assigned_to, projects(id, name, team_id)')
        .eq('id', id)
        .single();

      if (taskError || !taskData) {
        if (!cancelled) { setErrorMsg('Task not found.'); setLoading(false); }
        return;
      }

      const typedTask = taskData as unknown as TaskDetailRow;

      let assignee = 'Unassigned';
      if (typedTask.assigned_to) {
        const { data: assigneeData } = await supabase
          .from('users').select('id, full_name, email')
          .eq('id', typedTask.assigned_to).maybeSingle();
        if (assigneeData) assignee = (assigneeData as any).full_name ?? (assigneeData as any).email;
      }

      const { data: commentRows } = await supabase
        .from('comments').select('id, task_id, user_id, content, created_at')
        .eq('task_id', typedTask.id).order('created_at', { ascending: true });

      const rawComments = (commentRows ?? []) as CommentRow[];
      const authorIds = [...new Set(rawComments.map(c => c.user_id))];
      const authorMap = new Map<string, string>();

      if (authorIds.length > 0) {
        const { data: usersData } = await supabase
          .from('users').select('id, full_name, email').in('id', authorIds);
        (usersData ?? []).forEach((u: any) => authorMap.set(u.id, u.full_name ?? u.email));
      }

      if (!cancelled) {
        setTask(typedTask);
        setAssigneeName(assignee);
        setComments(rawComments.map(c => ({
          id: c.id, user_id: c.user_id, content: c.content, created_at: c.created_at,
          authorName: authorMap.get(c.user_id) ?? 'Unknown',
        })));
        setLoading(false);
      }
    }

    void loadTaskPage();
    return () => { cancelled = true; };
  }, [id, authLoading, user, navigate]);

  const teamId = task?.projects?.team_id ?? null;
  const isLeader = teamId ? isLeaderOf(teamId) : false;
  const canManage = isLeader;
  const canUpdateStatus = useMemo(() => {
    if (!user || !task) return false;
    if (user.role === 'instructor') return false;
    return isLeader || task.assigned_to === user.id;
  }, [user, task, isLeader]);

  async function handleStatusChange(newStatus: TaskStatus) {
    if (!task || !canUpdateStatus || newStatus === task.status) return;
    const previousStatus = task.status;
    setTask(prev => prev ? { ...prev, status: newStatus } : prev);

    const { error } = await supabase.from('tasks').update({ status: newStatus }).eq('id', task.id);
    if (error) {
      setTask(prev => prev ? { ...prev, status: previousStatus } : prev);
      setErrorMsg('Failed to update status.');
      return;
    }
    if (!error) {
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
      setTimeout(() => setToast(prev => prev?.id === toastId ? null : prev), 4000);
    }

  }

  async function handleUndo() {
    if (!toast || !task) return;
    const prev = toast.previousStatus;
    setToast(null);
    setTask(t => t ? { ...t, status: prev } : t);
    await supabase.from('tasks').update({ status: prev }).eq('id', task.id);
  }

  async function reloadComments(taskId: string) {
    const { data: commentRows } = await supabase
      .from('comments').select('id, task_id, user_id, content, created_at')
      .eq('task_id', taskId).order('created_at', { ascending: true });

    const rawComments = (commentRows ?? []) as CommentRow[];
    const authorIds = [...new Set(rawComments.map(c => c.user_id))];
    const authorMap = new Map<string, string>();

    if (authorIds.length > 0) {
      const { data: usersData } = await supabase
        .from('users').select('id, full_name, email').in('id', authorIds);
      (usersData ?? []).forEach((u: any) => authorMap.set(u.id, u.full_name ?? u.email));
    }

    setComments(rawComments.map(c => ({
      id: c.id, user_id: c.user_id, content: c.content, created_at: c.created_at,
      authorName: authorMap.get(c.user_id) ?? 'Unknown',
    })));
  }

  async function handleAddComment(e: FormEvent) {
    e.preventDefault();
    if (!task || !user) return;
    const trimmed = commentInput.trim();
    if (!trimmed) { setCommentError('Comment cannot be empty.'); return; }

    setCommentError('');
    setCommentSubmitting(true);

    const { error } = await supabase.from('comments').insert({
      task_id: task.id, user_id: user.id, content: trimmed,
    });

    if (!error) { await reloadComments(task.id); setCommentInput(''); }
    else setErrorMsg('Failed to add comment.');
    setCommentSubmitting(false);
  }

  async function handleDeleteTask() {
    if (!task || !canManage) return;
    if (!window.confirm('Delete this task? This cannot be undone.')) return;
    const { error } = await supabase.from('tasks').delete().eq('id', task.id);
    if (error) { setErrorMsg('Failed to delete task.'); return; }
    navigate(`/projects/${task.project_id}`, { replace: true });
  }

  if (!id) return <div className={styles.page}><p className="form-error">Task id missing.</p></div>;
  if (loading || authLoading) return <div className={styles.loading}><div className={styles.spinner} /></div>;
  if (errorMsg && !task) return <div className={styles.page}><p className="form-error">{errorMsg}</p><Link to="/dashboard" className="link">Go back</Link></div>;
  if (!task) return null;

  const currentCfg = STATUS_OPTIONS.find(s => s.value === task.status)!;

  return (
    <div className={styles.page}>

      {toast && (
        <div className={styles.toast}>
          <div className={styles.toastLeft}>
            <CheckCircle size={14} color="#1a7a52" />
            <span>{toast.message}</span>
          </div>
          <button className={styles.toastUndo} onClick={handleUndo}>Undo</button>
          <button className={styles.toastClose} onClick={() => setToast(null)}>✕</button>
        </div>
      )}

      <div className={styles.backRow}>
        <Link to={`/projects/${task.project_id}`} className={styles.backBtn}>
          <ArrowLeft size={14} />
          Back to project
        </Link>
        {task.projects?.name && (
          <span className={styles.projectCrumb}>{task.projects.name}</span>
        )}
      </div>

      <div className={styles.card}>

        <div className={styles.cardTop}>
          <div className={styles.titleArea}>
            <div className={styles.statusDot} style={{ background: currentCfg.color }} />
            <h1 className={styles.pageTitle}>{task.title}</h1>
          </div>
          {canManage && (
            <div className={styles.actionBtns}>
              <Link to={`/tasks/${task.id}/edit`} className={styles.iconBtn}>
                <Pencil size={14} />
                Edit
              </Link>
              <button
                type="button"
                onClick={handleDeleteTask}
                className={`${styles.iconBtn} ${styles.iconBtnDanger}`}
              >
                <Trash2 size={14} />
                Delete
              </button>
            </div>
          )}
        </div>

        <div className={styles.metaRow}>
          <div className={styles.metaChip}>
            <span className={styles.metaLabel}>Assignee</span>
            <span className={styles.metaValue}>{assigneeName}</span>
          </div>
          <div className={styles.metaChip}>
            <span className={styles.metaLabel}>Status</span>
            <span
              className={styles.statusPill}
              style={{ background: currentCfg.bg, color: currentCfg.color, borderColor: currentCfg.border }}
            >
              {currentCfg.icon}
              {currentCfg.label}
            </span>
          </div>
        </div>

        {task.description && (
          <div className={styles.descriptionBox}>
            <p className={styles.descriptionText}>{task.description}</p>
          </div>
        )}

        {canUpdateStatus && (
          <div className={styles.statusSection}>
            <p className={styles.statusSectionLabel}>Update status</p>
            <div className={styles.statusToggleGroup}>
              {STATUS_OPTIONS.map(opt => (
                <button
                  key={opt.value}
                  onClick={() => handleStatusChange(opt.value)}
                  className={`${styles.statusToggle} ${task.status === opt.value ? styles.statusToggleActive : ''}`}
                  style={task.status === opt.value ? {
                    background: opt.bg, color: opt.color, borderColor: opt.border,
                  } : {}}
                >
                  {opt.icon}
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {errorMsg && <p className="form-error" style={{ margin: 0 }}>{errorMsg}</p>}

        <div className={styles.divider} />

        <div className={styles.commentsSection}>
          <h2 className={styles.sectionTitle}>Comments</h2>

          <div className={styles.commentsWrap}>
            {comments.length === 0 && (
              <p className={styles.emptyComments}>No comments yet.</p>
            )}
            {comments.map(c => {
              const isOwn = c.user_id === user?.id;
              return (
                <div key={c.id} className={`${styles.commentCard} ${isOwn ? styles.commentCardOwn : ''}`}>
                  <div className={styles.commentHeader}>
                    <div className={styles.commentAvatar} style={{ background: isOwn ? 'linear-gradient(135deg,#E56ACF,#6C3EB6)' : 'rgba(108,62,182,.12)' }}>
                      <span style={{ color: isOwn ? '#fff' : '#6C3EB6' }}>
                        {c.authorName.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div className={styles.commentMeta}>
                      <span className={styles.commentAuthor}>{c.authorName}</span>
                      <span className={styles.commentTime}>
                        {new Date(c.created_at).toLocaleDateString('en-US', {
                          month: 'short', day: 'numeric',
                          hour: '2-digit', minute: '2-digit',
                        })}
                      </span>
                    </div>
                  </div>
                  <p className={styles.commentText}>{c.content}</p>
                </div>
              );
            })}
          </div>

          <form onSubmit={handleAddComment} className={styles.commentForm}>
            <textarea
              value={commentInput}
              onChange={e => setCommentInput(e.target.value)}
              rows={3}
              className={styles.commentTextarea}
              placeholder="Write a comment… (Cmd+Enter to submit)"
              onKeyDown={e => {
                if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                  e.preventDefault();
                  handleAddComment(e as any);
                }
              }}
            />
            {commentError && <p className="form-error">{commentError}</p>}
            <div className={styles.commentFormFooter}>
              <span className={styles.commentHint}>Ctrl+Enter to submit</span>
              <button
                type="submit"
                disabled={commentSubmitting || !commentInput.trim()}
                className={styles.commentSubmitBtn}
              >
                <Send size={13} />
                {commentSubmitting ? 'Sending…' : 'Comment'}
              </button>
            </div>
          </form>
        </div>

      </div>
    </div>
  );
}