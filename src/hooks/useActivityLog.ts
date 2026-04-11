import { useState, useEffect, useCallback } from 'react';
import { getLogsForEntity, type ActivityLog } from '../services/activityLogService';

export function useActivityLog(entityType: 'task' | 'project', entityId: string | undefined) {
    const [logs, setLogs] = useState<ActivityLog[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const loadLogs = useCallback(async () => {
        if (!entityId) return;
        setLoading(true);
        setError(null);
        try {
            const data = await getLogsForEntity(entityType, entityId);
            setLogs(data);
        } catch (err: any) {
            setError(err.message || 'Failed to load activity logs');
        } finally {
            setLoading(false);
        }
    }, [entityType, entityId]);

    useEffect(() => {
        loadLogs();
    }, [loadLogs]);

    return { logs, loading, error, refreshLogs: loadLogs };
}
