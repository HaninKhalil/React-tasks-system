import styles from '../../styles/Board.module.css';

interface Stats {
    total: number;
    inProgress: number;
    completed: number;
    percentage: number;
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
        </>
    );
}
