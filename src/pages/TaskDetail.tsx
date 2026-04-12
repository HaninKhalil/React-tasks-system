import { Link, useParams } from 'react-router-dom';
import { CheckCircle, ArrowLeft, Pencil, Trash2 } from 'lucide-react';
import styles from '../styles/TaskDetail.module.css';
import { useTaskDetailData } from '../hooks/useTaskDetailData';
import { useActivityLog } from '../hooks/useActivityLog';
import TaskComments from '../components/taskdetail/TaskComments';
import TaskActivity from '../components/taskdetail/TaskActivity';
import { STATUS_CONFIG } from '../constants/statusConfig';
import type { TaskStatus } from '../types/task';

const STATUS_OPTIONS = (Object.entries(STATUS_CONFIG) as [TaskStatus, typeof STATUS_CONFIG[TaskStatus]][]).map(
  ([value, cfg]) => ({ value, ...cfg })
);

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

        <TaskComments 
            comments={comments}
            user={user}
            commentInput={commentInput}
            setCommentInput={setCommentInput}
            commentError={commentError}
            commentSubmitting={commentSubmitting}
            handleAddComment={handleAddComment}
        />

        <div className={styles.divider} />

        <TaskActivity 
            logs={logs}
            logsLoading={logsLoading}
        />

      </div>
    </div>
  );
}