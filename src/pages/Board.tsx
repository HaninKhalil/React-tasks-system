import { useNavigate } from 'react-router-dom';
import type { TaskStatus } from '../types/task';
import styles from '../styles/Board.module.css';
import { useBoardData } from '../hooks/useBoardData';
import BoardStats from '../components/board/BoardStats';
import BoardFilter from '../components/board/BoardFilter';
import KanbanCard from '../components/board/KanbanCard';
import { STATUS_CONFIG } from '../constants/statusConfig';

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

    const filterOptions: { key: any; label: string; count: number }[] = [
        { key: 'all' as const, label: 'All tasks', count: tasks.length },
        { key: 'assigned_to_me' as const, label: 'Assigned to me', count: tasks.filter(t => t.assigned_to === user?.id).length },
        { key: 'assigned_to_others' as const, label: 'Assigned to others', count: tasks.filter(t => t.assigned_to && t.assigned_to !== user?.id).length },
    ];

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h1 className={styles.headerTitle}>Board</h1>
                <p className={styles.headerSubtitle}>Manage tasks across your projects</p>
            </div>

            {error && <div className="form-error">{error}</div>}

            <BoardStats stats={progressStats} />

            <BoardFilter 
                filterOptions={filterOptions}
                filterType={filterType}
                setFilterType={setFilterType}
                projectOptions={projectOptions}
                selectedProject={selectedProject}
                setSelectedProject={setSelectedProject}
                selectedStatus={selectedStatus}
                setSelectedStatus={setSelectedStatus}
            />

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
                                        <KanbanCard 
                                            key={task.id}
                                            task={task}
                                            cfg={cfg}
                                            navigate={navigate}
                                            isOverdue={isOverdue}
                                        />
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