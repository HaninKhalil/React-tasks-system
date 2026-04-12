import styles from '../../styles/InstructorManagement.module.css';

interface Props {
  stats: {
    projectCount: number;
    teamCount: number;
    memberCount: number;
    taskCount: number;
    taskDonePercent: number;
  };
  totalMembersCount: number;
}

export default function InstructorStats({ stats, totalMembersCount }: Props) {
  return (
    <div className={styles.statsGrid}>
      <div className={styles.statsCard}>
        <div className={styles.statsLabel}>Projects</div>
        <div className={styles.statsValue}>{stats.projectCount}</div>
      </div>
      <div className={styles.statsCard}>
        <div className={styles.statsLabel}>Teams</div>
        <div className={styles.statsValue}>{stats.teamCount}</div>
      </div>
      <div className={styles.statsCard}>
        <div className={styles.statsLabel}>Assigned members</div>
        <div className={styles.statsValue}>{stats.memberCount}</div>
      </div>
      <div className={styles.statsCard}>
        <div className={styles.statsLabel}>Total students</div>
        <div className={styles.statsValue}>{totalMembersCount}</div>
      </div>
      <div className={styles.statsCard}>
        <div className={styles.statsLabel}>Total tasks</div>
        <div className={styles.statsValue}>{stats.taskCount}</div>
      </div>
      <div className={styles.statsCard}>
        <div className={styles.statsLabel}>Done rate</div>
        <div className={styles.statsValue}>{stats.taskDonePercent}%</div>
      </div>
    </div>
  );
}
