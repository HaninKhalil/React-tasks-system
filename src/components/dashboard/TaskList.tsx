import { useNavigate } from 'react-router-dom';
import type { Task } from '../../types/task';
import { isOverdue } from '../../utils/taskUtils';
import styles from '../../styles/TaskList.module.css';
import { AlertCircle, Clock, Circle, CheckCircle } from 'lucide-react';

interface Props { tasks: Task[]; }

type TaskStatus = 'todo' | 'in_progress' | 'done';

const STATUS_CFG: Record<TaskStatus, { label: string; color: string; bg: string; pillBg: string; border: string; icon: React.ReactNode }> = {
    todo: {
        label:  'Todo',
        color:  '#4F6AF5',
        bg:     'rgba(79,106,245,0.04)',
        pillBg: 'rgba(79,106,245,0.08)',
        border: '#4F6AF5',
        icon:   <Circle size={12} />,
    },
    in_progress: {
        label:  'In progress',
        color:  '#92400E',
        bg:     'rgba(245,158,11,0.05)',
        pillBg: 'rgba(245,158,11,0.1)',
        border: '#F59E0B',
        icon:   <Clock size={12} />,
    },
    done: {
        label:  'Done',
        color:  '#0D7A5F',
        bg:     'rgba(62,207,171,0.05)',
        pillBg: 'rgba(62,207,171,0.1)',
        border: '#3ECFAB',
        icon:   <CheckCircle size={12} />,
    },
};

export default function TaskList({ tasks }: Props) {
    const navigate = useNavigate();

    if (tasks.length === 0) {
        return (
            <div className={styles.empty}>
                <p>No tasks assigned yet.</p>
            </div>
        );
    }

    return (
        <div className={styles.timeline}>
            {tasks.map((task, i) => {
                const overdue = isOverdue(task);
                const cfg     = STATUS_CFG[task.status as TaskStatus] ?? STATUS_CFG.todo;
                const isLast  = i === tasks.length - 1;

                return (
                    <div key={task.id} className={styles.row}>
                        <div className={styles.bulletCol}>
                            <div
                                className={styles.dot}
                                style={{
                                    background:  overdue ? '#E53E3E' : cfg.border,
                                    borderColor: overdue ? '#E53E3E' : cfg.border,
                                }}
                            />
                            {!isLast && <div className={styles.line} />}
                        </div>

                        <div
                            className={`${styles.card} ${overdue ? styles.cardOverdue : ''}`}
                            style={{ background: overdue ? '#FEF2F2' : cfg.bg }}
                            onClick={() => navigate(`/tasks/${task.id}`)}
                        >
                            <div className={styles.cardLeft}>
                                <span className={styles.taskTitle}>{task.title}</span>
                                {task.due_date && (
                                    <span className={`${styles.due} ${overdue ? styles.dueRed : ''}`}>
                                        {overdue ? <AlertCircle size={10} /> : <Clock size={10} />}
                                        {new Date(task.due_date).toLocaleDateString('en-US', {
                                            month: 'short', day: 'numeric',
                                        })}
                                    </span>
                                )}
                            </div>
                            <div className={styles.cardRight}>
                                <span
                                    className={styles.pill}
                                    style={{
                                        background: overdue ? 'rgba(229,62,62,0.1)' : cfg.pillBg,
                                        color:      overdue ? '#C53030'             : cfg.color,
                                    }}
                                >
                                    {overdue ? 'Overdue' : cfg.label}
                                </span>
                                <div className={styles.arrow}>›</div>
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}