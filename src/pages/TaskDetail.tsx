import { Link, useParams } from 'react-router-dom';
import { CheckCircle, Clock, Circle, ArrowLeft, Pencil, Trash2, Send } from 'lucide-react';
import styles from '../styles/TaskDetail.module.css';
import { useTaskDetailData } from '../hooks/useTaskDetailData';
import { useActivityLog } from '../hooks/useActivityLog';
import type { TaskStatus } from '../types/task';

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
  const {
    loading, errorMsg, task, assigneeName, comments, commentInput, setCommentInput,
    commentError, commentSubmitting, toast, setToast, canManage, canUpdateStatus,
    handleStatusChange, handleUndo, handleAddComment, handleDeleteTask, user
  } = useTaskDetailData(id);

  const { logs, loading: logsLoading } = useActivityLog('task', id);

  if (!id) return <div className={styles.page}><p className="form-error">Task id missing.</p></div>;
  if (loading) return <div className={styles.loading}><div className={styles.spinner} /></div>;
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

        <div className={styles.divider} />

        <div className={styles.commentsSection}>
          <h2 className={styles.sectionTitle}>Activity History</h2>
          {logsLoading ? (
            <p style={{ fontSize: 14, color: '#6E6E73' }}>Loading activity...</p>
          ) : logs.length === 0 ? (
            <p className={styles.emptyComments}>No recent activity.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {logs.map(log => (
                <div key={log.id} style={{ fontSize: 13, color: '#1C1C1E', padding: '10px', background: '#F5F5F7', borderRadius: 8 }}>
                  <strong style={{ color: '#6C3EB6' }}>{log.users?.full_name || 'System'}</strong> 
                  {' '}
                  {log.action_type === 'STATUS_CHANGED' && <span>changed status from <b>{log.old_value}</b> to <b>{log.new_value}</b></span>}
                  {log.action_type === 'ASSIGNMENT_CHANGED' && <span>reassigned task</span>}
                  {log.action_type === 'TASK_CREATED' && <span>created the task</span>}
                  {log.action_type === 'PROJECT_CREATED' && <span>created project</span>}
                  {' - '}
                  <span style={{ color: '#86868B', fontSize: 12 }}>
                    {new Date(log.created_at).toLocaleDateString() + ' ' + new Date(log.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}