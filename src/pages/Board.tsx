import { useNavigate } from 'react-router-dom';
import { FolderOpen, User, Clock, AlertCircle } from 'lucide-react';
import type { TaskStatus } from '../types/task';
import styles from '../styles/Board.module.css';
import { useBoardData } from '../hooks/useBoardData';
import type { FilterKey } from '../hooks/useBoardData';

const STATUS_CONFIG: Record<TaskStatus, { bg: string; border: string; dot: string; label: string; hoverBorder: string }> = {
    todo: {
        bg: '#F5F3FF',
        border: '#9B6DE3',
        dot: '#6C3EB6',
        hoverBorder: '#6C3EB6',
        label: 'To Do',
    },
    in_progress: {
        bg: '#FFFBEB',
        border: '#F59E0B',
        dot: '#D97706',
        hoverBorder: '#D97706',
        label: 'In Progress',
    },

    done: {
        bg: '#F0FDF9',
        border: '#3ED598',
        dot: '#1a7a52',
        hoverBorder: '#1a7a52',
        label: 'Done',
    },
};

export default function Board() {
    const navigate = useNavigate();
    
    const { 
        tasks, tasksByStatus, progressStats, 
        projectOptions, filterType, setFilterType, 
        selectedProject, setSelectedProject, selectedStatus, 
        setSelectedStatus, isLoading, error, user
    } = useBoardData();

    const isOverdue = (dueDate: string | null) => {
        if (!dueDate) return false;
        return new Date(dueDate) < new Date();
    };

    if (isLoading) {
        return (
            <div className={styles.loadingWrapper}>
                <div className={styles.loadingText}>Loading board…</div>
            </div>
        );
    }

    const filterOptions: { key: FilterKey; label: string; count: number }[] = [
        { key: 'all', label: 'All tasks', count: tasks.length },
        { key: 'assigned_to_me', label: 'Assigned to me', count: tasks.filter(t => t.assigned_to === user?.id).length },
        { key: 'assigned_to_others', label: 'Assigned to others', count: tasks.filter(t => t.assigned_to && t.assigned_to !== user?.id).length },
    ];

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h1 className={styles.headerTitle}>Board</h1>
                <p className={styles.headerSubtitle}>Manage tasks across your projects</p>
            </div>

            {error && <div className="form-error">{error}</div>}

            <div className={styles.statsGrid}>
                <div className={styles.statCard}>
                    <div className={styles.statLabel}>Total tasks</div>
                    <div className={`${styles.statValue} ${styles.statValuePrimary}`}>{progressStats.total}</div>
                </div>
                <div className={styles.statCard}>
                    <div className={styles.statLabel}>In progress</div>
                    <div className={`${styles.statValue} ${styles.statValueAmber}`}>{progressStats.inProgress}</div>
                </div>

                <div className={styles.statCard}>
                    <div className={styles.statLabel}>Completed</div>
                    <div className={`${styles.statValue} ${styles.statValueGreen}`}>{progressStats.completed}</div>
                </div>
                <div className={styles.statCard}>
                    <div className={styles.statLabel}>Progress</div>
                    <div className={`${styles.statValue} ${styles.statValuePrimary}`}>{progressStats.percentage}%</div>
                </div>
            </div>

            <div className={styles.progressBarWrapper}>
                <div className={styles.progressBarTrack}>
                    <div className={styles.progressBarFill} style={{ width: `${progressStats.percentage}%` }} />
                </div>
            </div>

            <div className={styles.filterRow}>
                {filterOptions.map(filter => (
                    <button
                        key={filter.key}
                        onClick={() => setFilterType(filter.key)}
                        className={`${styles.filterBtn} ${filterType === filter.key ? styles.filterBtnActive : ''}`}
                    >
                        {filter.label}
                        <span className={styles.filterCount}>({filter.count})</span>
                    </button>
                ))}
                
                <select 
                    className={styles.filterSelect}
                    value={selectedProject}
                    onChange={(e) => setSelectedProject(e.target.value)}
                >
                    <option value="all">All Projects</option>
                    {projectOptions.map(p => (
                        <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                </select>

                <select 
                    className={styles.filterSelect}
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value)}
                >
                    <option value="all">All Statuses</option>
                    <option value="todo">To Do</option>
                    <option value="in_progress">In Progress</option>

                    <option value="done">Done</option>
                </select>
            </div>

            <div className={styles.kanbanGrid}>
                {((selectedStatus === 'all' ? ['todo', 'in_progress', 'done'] : [selectedStatus]) as TaskStatus[]).map(status => {
                    const statusTasks = tasksByStatus[status];
                    const cfg = STATUS_CONFIG[status];

                    return (
                        <div key={status}>
                            <div className={styles.columnHeader} style={{ borderBottom: `2px solid ${cfg.border}` }}>
                                <span className={styles.columnDot} style={{ backgroundColor: cfg.dot }} />
                                <h3 className={styles.columnTitle}>{cfg.label}</h3>
                                <span
                                    className={styles.columnBadge}
                                    style={{ background: cfg.bg, borderColor: cfg.border, color: cfg.dot }}
                                >
                                    {statusTasks.length}
                                </span>
                            </div>

                            <div className={styles.cardList}>
                                {statusTasks.length === 0 ? (
                                    <div className={styles.emptyColumn}>
                                        <div>No tasks yet</div>
                                    </div>
                                ) : (
                                    statusTasks.map(task => (
                                        <div
                                            key={task.id}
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
                                    ))
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}