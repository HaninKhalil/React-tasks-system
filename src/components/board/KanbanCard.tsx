import { FolderOpen, User, Clock, AlertCircle } from 'lucide-react';
import styles from '../../styles/Board.module.css';
import type { TaskWithDetails } from '../../hooks/useBoardData';
import type { STATUS_CONFIG } from '../../constants/statusConfig';

interface Props {
    task: TaskWithDetails;
    cfg: typeof STATUS_CONFIG[keyof typeof STATUS_CONFIG];
    navigate: (path: string) => void;
    isOverdue: (dueDate: string | null) => boolean;
}

export default function KanbanCard({ task, cfg, navigate, isOverdue }: Props) {
    return (
        <div
            onClick={() => navigate(`/tasks/${task.id}`)}
            className={styles.taskCard}
            style={{ background: cfg.bg, borderColor: cfg.border }}
            onMouseOver={e => { (e.currentTarget as HTMLElement).style.borderColor = cfg.hoverBorder; }}
            onMouseOut={e => { (e.currentTarget as HTMLElement).style.borderColor = cfg.border; }}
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
                        <div className={styles.taskAssignee}>
                            <User size={12} />
                            {task.assignee_name}
                        </div>
                    ) : (
                        <div className={styles.taskUnassigned}>Unassigned</div>
                    )}
                    {task.due_date && (
                        <div className={isOverdue(task.due_date) ? styles.taskDueDateOverdue : styles.taskDueDate}>
                            {isOverdue(task.due_date)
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
