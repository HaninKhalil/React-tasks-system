import { Link, useParams } from 'react-router-dom';
import styles from '../styles/task-detail/TaskDetail.module.css';
import { useTaskDetailData } from '../hooks/useTaskDetailData';
import Toast from '../components/task-detail/Toast';
import TaskHeader from '../components/task-detail/TaskHeader';
import TaskMeta from '../components/task-detail/TaskMeta';
import TaskDescription from '../components/task-detail/TaskDescription';
import StatusUpdateSection from '../components/task-detail/StatusUpdateSection';
import TaskComments from '../components/task-detail/TaskComments';
import { STATUS_CONFIG } from '../constants/statusConfig';
import PageLoader from '../components/common/PageLoader';
import BackButton from '../components/common/BackButton';
import type { TaskStatus } from '../types/task';

const STATUS_OPTIONS = (Object.entries(STATUS_CONFIG) as [TaskStatus, typeof STATUS_CONFIG[TaskStatus]][]).map(
  ([value, cfg]) => ({ value, ...cfg })
);

export default function TaskDetail() {
  const { id } = useParams();
  const {
    loading, errorMsg, task, assigneeName, comments, commentInput, setCommentInput,
    commentError, commentSubmitting, toast, setToast, canManage, canAddComment, canUpdateStatus,
    isProjectLocked, readOnlyReason,
    handleStatusChange, handleUndo, handleAddComment, handleDeleteTask, user
  } = useTaskDetailData(id);


  if (!id) return <div className={styles.page}><p className="form-error">Task id missing.</p></div>;
  if (loading) return <PageLoader message="Loading task details..." />;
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

      <div className={`${styles.backRow} animate-slide-left`}>
        <BackButton
            to={`/projects/${task.project_id}`}
            label="Back to project"
            style={{ marginBottom: 0 }}
        />
        {task.projects?.name && (
          <span className={styles.projectCrumb}>{task.projects.name}</span>
        )}
      </div>

      <div className={`${styles.card} animate-fade-up delay-1`}>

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
          priority={task.priority ?? 'medium'}
        />

        {task.description && (
          <TaskDescription description={task.description} />
        )}

        {isProjectLocked && (
          <p className="form-error" style={{ margin: 0 }}>{readOnlyReason}</p>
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
          canAddComment={canAddComment}
          readOnlyReason={readOnlyReason}
          handleAddComment={handleAddComment}
        />

        <div className={styles.divider} />


      </div>
    </div>
  );
}
