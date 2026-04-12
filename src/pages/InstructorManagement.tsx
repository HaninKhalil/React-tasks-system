import { UserPlus, Download } from 'lucide-react';
import styles from '../styles/InstructorManagement.module.css';
import { useInstructorManagementData } from '../hooks/useInstructorManagementData';
import { downloadProjectsCSV } from '../services/exportService';
import InstructorStats from '../components/instructor/InstructorStats';
import PendingRequests from '../components/instructor/PendingRequests';
import ProjectTrackerCard from '../components/instructor/ProjectTrackerCard';
import AddUserModal from '../components/instructor/AddUserModal';

export default function InstructorManagement() {
  const {
    projects,
    isLoading,
    error,
    approvalAction,
    totalMembersCount,
    showAddModal,
    setShowAddModal,
    newUserForm,
    setNewUserForm,
    createLoading,
    createError,
    setCreateError,
    handleCreateUser,
    pendingRequests,
    handleApproveRequest,
    handleRejectRequest,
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
          <h1 className={styles.headerTitle}>Instructor management</h1>
          <p className={styles.headerSubtitle}>
            Manage account requests, projects, teams, and task progress.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            onClick={() => downloadProjectsCSV(projects)}
            className="btn"
            style={{ display: 'flex', alignItems: 'center', gap: 6, background: '#F5F5F7', color: '#1C1C1E', border: '1px solid #D1D1D6' }}
          >
            <Download size={15} />
            Export to CSV
          </button>
          <button
            onClick={() => setShowAddModal(true)}
            className="btn btn-primary"
            style={{ display: 'flex', alignItems: 'center', gap: 6 }}
          >
            <UserPlus size={15} />
            Add member
          </button>
        </div>
      </div>

      <PendingRequests 
        requests={pendingRequests}
        approvalAction={approvalAction}
        handleApproveRequest={handleApproveRequest}
        handleRejectRequest={handleRejectRequest}
      />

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

      <AddUserModal 
        show={showAddModal}
        onClose={() => { setShowAddModal(false); setCreateError(null); }}
        newUserForm={newUserForm}
        setNewUserForm={setNewUserForm}
        createLoading={createLoading}
        createError={createError}
        handleCreateUser={handleCreateUser}
      />
    </div>
  );
}