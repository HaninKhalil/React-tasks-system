import styles from '../../styles/Board.module.css';

interface Stats {
    total: number;
    inProgress: number;
    completed: number;
    percentage: number;
    overdue?: number;
    usersCount?: Record<string, number>;
}

export default function BoardStats({ stats }: { stats: Stats }) {
    return (
        <>
            <div className={styles.statsGrid}>
                <div className={styles.statCard}>
                    <div className={styles.statLabel}>Total tasks</div>
                    <div className={`${styles.statValue} ${styles.statValuePrimary}`}>{stats.total}</div>
                </div>
                <div className={styles.statCard}>
                    <div className={styles.statLabel}>In progress</div>
                    <div className={`${styles.statValue} ${styles.statValueAmber}`}>{stats.inProgress}</div>
                </div>

                <div className={styles.statCard}>
                    <div className={styles.statLabel}>Completed</div>
                    <div className={`${styles.statValue} ${styles.statValueGreen}`}>{stats.completed}</div>
                </div>

                {stats.overdue !== undefined && (
                    <div className={styles.statCard}>
                        <div className={styles.statLabel}>Overdue</div>
                        <div className={`${styles.statValue}`} style={{color: '#C53030'}}>{stats.overdue}</div>
                    </div>
                )}

                <div className={styles.statCard}>
                    <div className={styles.statLabel}>Progress</div>
                    <div className={`${styles.statValue} ${styles.statValuePrimary}`}>{stats.percentage}%</div>
                </div>
            </div>

            <div className={styles.progressBarWrapper}>
                <div className={styles.progressBarTrack}>
                    <div className={styles.progressBarFill} style={{ width: `${stats.percentage}%` }} />
                </div>
            </div>

            {stats.usersCount && Object.keys(stats.usersCount).length > 0 && (
                <div style={{ marginTop: '16px', fontSize: '13px', color: 'var(--color-text-secondary)' }}>
                    <strong>Tasks per user:</strong> {Object.entries(stats.usersCount).sort((a,b) => b[1]-a[1]).map(([name, count]) => `${name} (${count})`).join(', ')}
                </div>
            )}
        </>
    );
}
