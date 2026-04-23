import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { TaskStatus } from '../types/task';
import styles from '../styles/Board.module.css';
import { useBoardData } from '../hooks/useBoardData';
import BoardStats from '../components/board/BoardStats';
import BoardFilter from '../components/board/BoardFilter';
import KanbanCard from '../components/board/KanbanCard';
import { STATUS_CONFIG } from '../constants/statusConfig';
import { updateTask } from '../services/taskService';
import Toast from '../components/task-detail/Toast';
import PageLoader from '../components/common/PageLoader';

export default function Board() {
    const navigate = useNavigate();

    const {
        tasks, tasksByStatus, progressStats,
        projectOptions, filterType, setFilterType,
        selectedProject, setSelectedProject, selectedStatus,
        setSelectedStatus, searchQuery, setSearchQuery, 
        isLoading, isUpdating, setIsUpdating, error, user, loadTasks, setTasks
    } = useBoardData();

    const [toast, setToast] = useState<{message: string, type: 'success'|'error'} | null>(null);

    const handleDrop = async (e: React.DragEvent, newStatus: TaskStatus) => {
        e.preventDefault();
        if (isUpdating) return;

        const taskId = e.dataTransfer.getData('taskId');
        const oldStatus = e.dataTransfer.getData('oldStatus') as TaskStatus;
        
        if(!taskId || newStatus === oldStatus) return;
        
        const task = tasks.find(t => t.id === taskId);
        if (!task) return;
        
        if (user?.role === 'student' && task.assigned_to !== user?.id) {
            setToast({ message: "You don't have permission to move this task.", type: 'error' });
            return;
        }

        setIsUpdating(true);
        setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: newStatus } : t));
        
        try {
            await updateTask(taskId, { status: newStatus });
            setToast({ message: 'Task updated successfully', type: 'success' });
        } catch (err: any) {
            setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: oldStatus } : t));
            setToast({ message: err.message || 'Error moving task', type: 'error' });
        } finally {
            setIsUpdating(false);
        }
    };


    if (isLoading) return <PageLoader message="Loading your workspace..." />;

    const filterOptions: { key: any; label: string; count: number }[] = [
        { key: 'all' as const, label: 'All tasks', count: tasks.length },
        ...(user?.role === 'instructor' ? [] : [
            { key: 'assigned_to_me' as const, label: 'Assigned to me', count: tasks.filter(t => t.assigned_to === user?.id).length },
            { key: 'assigned_to_others' as const, label: 'Assigned to others', count: tasks.filter(t => t.assigned_to && t.assigned_to !== user?.id).length },
        ]),
    ];
    const visibleStatuses = selectedStatus === 'all' || selectedStatus === 'overdue'
        ? ['todo', 'in_progress', 'done']
        : [selectedStatus];

    return (
        <div className={styles.container}>
            <div className={`${styles.header} animate-fade-up`}>
                <h1 className={styles.headerTitle}>Board</h1>
                <p className={styles.headerSubtitle}>Manage tasks across your projects</p>
            </div>

            {error && (
                <div className="form-error" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span>{error}</span>
                    <button onClick={loadTasks} className="btn-secondary" style={{ padding: '4px 8px', fontSize: '12px' }}>Retry</button>
                </div>
            )}
            
            {toast && (
                <Toast 
                    message={toast.message} 
                    type={toast.type} 
                    onClose={() => setToast(null)} 
                />
            )}

            <div className="animate-fade-up delay-1">
                <BoardStats stats={progressStats} />
            </div>

            <div className="animate-fade-up delay-2">
                <BoardFilter
                    filterOptions={filterOptions}
                    filterType={filterType}
                    setFilterType={setFilterType}
                    projectOptions={projectOptions}
                    selectedProject={selectedProject}
                    setSelectedProject={setSelectedProject}
                    selectedStatus={selectedStatus}
                    setSelectedStatus={setSelectedStatus}
                    searchQuery={searchQuery}
                    setSearchQuery={setSearchQuery}
                />
            </div>

            <div className={`${styles.kanbanGrid} animate-fade-up delay-3`}>
                {(visibleStatuses as TaskStatus[]).map((status, colIdx) => {
                    const statusTasks = tasksByStatus[status];
                    const cfg = STATUS_CONFIG[status];
                    const colDelay = ['delay-3', 'delay-4', 'delay-5'][colIdx] ?? 'delay-3';

                    return (
                        <div
                            key={status}
                            className={`animate-fade-up ${colDelay}`}
                            onDragOver={(e) => {
                                e.preventDefault();
                                e.currentTarget.style.backgroundColor = 'rgba(0,0,0,0.02)';
                            }}
                            onDragLeave={(e) => {
                                e.currentTarget.style.backgroundColor = 'transparent';
                            }}
                            onDrop={(e) => {
                                e.currentTarget.style.backgroundColor = 'transparent';
                                handleDrop(e, status);
                            }}
                            style={{ transition: 'background-color 0.2s', borderRadius: '8px', paddingBottom: '20px' }}
                        >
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
                                            user={user!}
                                            isUpdating={isUpdating}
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
