import { Download } from 'lucide-react';
import styles from '../styles/InstructorManagement.module.css';
import { useInstructorManagementData } from '../hooks/useInstructorManagementData';
import { downloadProjectsCSV } from '../services/exportService';
import InstructorStats from '../components/instructor/InstructorStats';
import ProjectTrackerCard from '../components/instructor/ProjectTrackerCard';

export default function InstructorManagement() {
  const {
    projects,
    isLoading,
    error,
    totalMembersCount,
    overallStats,
    loading
  } = useInstructorManagementData();

  if (isLoading || loading) {
    return (
      <div className={styles.loadingWrapper}>
        <div className={styles.loadingText}>Loading instructor overview…</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.container}>
        <div className={styles.errorBanner}>{error}</div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.headerTitle}>Instructor Overview</h1>
          <p className={styles.headerSubtitle}>
            Overview projects, teams, and task progress.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            onClick={() => downloadProjectsCSV(projects)}
            className="btn btn-primary"
            style={{ display: 'flex', alignItems: 'center', gap: 6 }}
          >
            <Download size={15} />
            Export to CSV
          </button>
        </div>
      </div>

      <InstructorStats
        stats={overallStats}
        totalMembersCount={totalMembersCount}
      />

      {projects.length === 0 ? (
        <div className={styles.emptyState}>
          <div className={styles.emptyTitle}>No projects available yet</div>
          <div className={styles.emptySubtitle}>Create projects to begin tracking.</div>
        </div>
      ) : (
        <div>
          <h2 className={styles.sectionTitle} style={{ marginBottom: 12 }}>Projects</h2>
          <div className={styles.projectList}>
            {projects.map(project => (
              <ProjectTrackerCard key={project.id} project={project} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}