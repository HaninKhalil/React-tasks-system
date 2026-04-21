import { FolderOpen, User, Clock, AlertCircle } from 'lucide-react';
import styles from '../../styles/Board.module.css';
import type { TaskWithDetails } from '../../hooks/useBoardData';
import type { STATUS_CONFIG } from '../../constants/statusConfig';
import { isDueDateOverdue } from '../../utils';

interface Props {
    task: TaskWithDetails;
    cfg: typeof STATUS_CONFIG[keyof typeof STATUS_CONFIG];
    navigate: (path: string) => void;
    user: any;
    isUpdating: boolean;
}

export default function KanbanCard({ task, cfg, navigate, user, isUpdating }: Props) {
    const canMove = user?.role === 'instructor' || (user?.role === 'student' && task.assigned_to === user?.id);

    return (
        <div
            draggable={canMove && !isUpdating}
            onDragStart={(e) => {
                e.dataTransfer.setData('taskId', task.id);
                e.dataTransfer.setData('oldStatus', task.status);
                // Optional UI fade when dragging
                if (e.currentTarget) e.currentTarget.style.opacity = '0.5';
            }}
            onDragEnd={(e) => {
                if (e.currentTarget) e.currentTarget.style.opacity = '1';
            }}
            onClick={() => navigate(`/tasks/${task.id}`)}
            className={styles.taskCard}
            style={{ 
                background: cfg.bg, 
                borderColor: cfg.border,
                cursor: (canMove && !isUpdating) ? 'grab' : 'pointer',
                opacity: isUpdating ? 0.6 : 1,
                pointerEvents: isUpdating ? 'none' : 'auto'
            }}
            onMouseOver={e => { if(!isUpdating) (e.currentTarget as HTMLElement).style.borderColor = cfg.hoverBorder; }}
            onMouseOut={e => { if(!isUpdating) (e.currentTarget as HTMLElement).style.borderColor = cfg.border; }}
        >
            <div className={styles.taskTitle}>{task.title}</div>

            {task.description && (
                <div className={styles.taskDescription}>{task.description}</div>
            )}

            <div className={styles.taskMeta}>
                <div className={styles.taskProject}>
                    <FolderOpen size={12} />
                    {task.project_name}
                </div>
                <div className={styles.taskMetaRow}>
                    {task.assignee_name ? (
                        <div 
                            className={styles.taskAssignee} 
                            style={{ cursor: 'pointer' }}
                            onClick={(e) => {
                                e.stopPropagation();
                                navigate(`/workload/${task.assigned_to}`);
                            }}
                            title={`View ${task.assignee_name}'s profile`}
                        >
                            <User size={12} />
                            {task.assignee_name}
                        </div>
                    ) : (
                        <div className={styles.taskUnassigned}>Unassigned</div>
                    )}
                    {task.due_date && (
                        <div className={isDueDateOverdue(task.due_date, task.status) ? styles.taskDueDateOverdue : styles.taskDueDate}>
                            {isDueDateOverdue(task.due_date, task.status)
                                ? <AlertCircle size={12} />
                                : <Clock size={12} />
                            }
                            {new Date(task.due_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
