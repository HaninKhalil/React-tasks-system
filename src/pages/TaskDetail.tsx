import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import styles from '../styles/task-detail/TaskDetail.module.css';
import { useTaskDetailData } from '../hooks/useTaskDetailData';
import { useActivityLog } from '../hooks/useActivityLog';
import Toast from '../components/task-detail/Toast';
import TaskHeader from '../components/task-detail/TaskHeader';
import TaskMeta from '../components/task-detail/TaskMeta';
import TaskDescription from '../components/task-detail/TaskDescription';
import StatusUpdateSection from '../components/task-detail/StatusUpdateSection';
import TaskComments from '../components/task-detail/TaskComments';
import TaskActivity from '../components/task-detail/TaskActivity';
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
        <Toast
          message={toast.message}
          onUndo={handleUndo}
          onClose={() => setToast(null)}
        />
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

        <TaskHeader
          taskId={task.id}
          taskTitle={task.title}
          statusColor={currentCfg.color}
          canManage={canManage}
          onDelete={handleDeleteTask}
        />

        <TaskMeta
          assigneeName={assigneeName}
          statusConfig={currentCfg}
        />

        {task.description && (
          <TaskDescription description={task.description} />
        )}

        {canUpdateStatus && (
          <StatusUpdateSection
            currentStatus={task.status}
            onStatusChange={handleStatusChange}
          />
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