import styles from '../../styles/task-detail/TaskDetail.module.css';
import { EMPTY_STATES } from '../../constants/taskDetail';
import type { ActivityLog } from '../../services/activityLogService';

interface Props {
    logs: ActivityLog[];
    logsLoading: boolean;
}

export default function TaskActivity({ logs, logsLoading }: Props) {
    return (
        <div className={styles.commentsSection}>
            <h2 className={styles.sectionTitle}>Activity History</h2>
            {logsLoading ? (
                <p style={{ fontSize: 14, color: '#6E6E73' }}>{EMPTY_STATES.LOADING_ACTIVITY}</p>
            ) : logs.length === 0 ? (
                <p className={styles.emptyComments}>{EMPTY_STATES.NO_ACTIVITY}</p>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {logs.map(log => (
                        <div key={log.id} style={{ fontSize: 13, color: '#1C1C1E', padding: '10px', background: '#F5F5F7', borderRadius: 8 }}>
                            <strong style={{ color: '#6C3EB6' }}>{log.users?.full_name || 'System'}</strong>
                            {' '}
                            {log.action_type === 'STATUS_CHANGED' && <span>changed status from <b>{log.old_value}</b> to <b>{log.new_value}</b></span>}
                            {log.action_type === 'ASSIGNMENT_CHANGED' && <span>reassigned task</span>}
                            {log.action_type === 'TASK_CREATED' && <span>created the task</span>}
                            {log.action_type === 'PROJECT_CREATED' && <span>created project</span>}
                            {' - '}
                            <span style={{ color: '#86868B', fontSize: 12 }}>
                                {new Date(log.created_at).toLocaleDateString() + ' ' + new Date(log.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
