import { useNavigate } from 'react-router-dom';
import type { Task } from '../../types/task';
import { isOverdue } from '../../utils/taskUtils';
import styles from '../../styles/TaskList.module.css';
import { AlertCircle, Clock } from 'lucide-react';
import { STATUS_CONFIG } from '../../constants/statusConfig';

interface Props { tasks: Task[]; }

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
                const cfg = STATUS_CONFIG[task.status];
                const isLast = i === tasks.length - 1;

                return (
                    <div key={task.id} className={styles.row}>
                        <div className={styles.bulletCol}>
                            <div
                                className={styles.dot}
                                style={{ background: cfg.dotBg, borderColor: cfg.border }}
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
                                        {overdue
                                            ? <AlertCircle size={10} />
                                            : <Clock size={10} />
                                        }
                                        {new Date(task.due_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                    </span>
                                )}
                            </div>
                            <div className={styles.cardRight}>
                                <span
                                    className={styles.pill}
                                    style={{
                                        background: overdue ? 'rgba(229,62,62,0.1)' : cfg.pillBg,
                                        color: overdue ? '#C53030' : cfg.color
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