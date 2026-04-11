import { UserPlus, X, Download } from 'lucide-react';
import styles from '../styles/InstructorManagement.module.css';
import { useInstructorManagementData } from '../hooks/useInstructorManagementData';
import { downloadProjectsCSV } from '../services/exportService';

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

      {pendingRequests.length > 0 && (
        <div className={styles.requestsSection}>
          <h2 className={styles.sectionTitle}>
            Pending requests ({pendingRequests.length})
          </h2>
          <div className={styles.requestList}>
            {pendingRequests.map(request => (
              <div key={request.id} className={styles.requestCard}>
                <div>
                  <div className={styles.requestName}>{request.full_name}</div>
                  <div className={styles.requestEmail}>{request.email}</div>
                  {request.message && (
                    <div className={styles.requestMessage}>{request.message}</div>
                  )}
                </div>
                <div className={styles.requestActions}>
                  <button
                    onClick={() => handleApproveRequest(request)}
                    disabled={approvalAction === request.id}
                    className={styles.btnApprove}
                  >
                    {approvalAction === request.id ? 'Processing…' : 'Approve'}
                  </button>
                  <button
                    onClick={() => handleRejectRequest(request.id)}
                    disabled={approvalAction === request.id}
                    className={styles.btnReject}
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className={styles.statsGrid}>
        <div className={styles.statsCard}>
          <div className={styles.statsLabel}>Projects</div>
          <div className={styles.statsValue}>{overallStats.projectCount}</div>
        </div>
        <div className={styles.statsCard}>
          <div className={styles.statsLabel}>Teams</div>
          <div className={styles.statsValue}>{overallStats.teamCount}</div>
        </div>
        <div className={styles.statsCard}>
          <div className={styles.statsLabel}>Assigned members</div>
          <div className={styles.statsValue}>{overallStats.memberCount}</div>
        </div>
        <div className={styles.statsCard}>
          <div className={styles.statsLabel}>Total students</div>
          <div className={styles.statsValue}>{totalMembersCount}</div>
        </div>
        <div className={styles.statsCard}>
          <div className={styles.statsLabel}>Total tasks</div>
          <div className={styles.statsValue}>{overallStats.taskCount}</div>
        </div>
        <div className={styles.statsCard}>
          <div className={styles.statsLabel}>Done rate</div>
          <div className={styles.statsValue}>{overallStats.taskDonePercent}%</div>
        </div>
      </div>

      {projects.length === 0 ? (
        <div className={styles.emptyState}>
          <div className={styles.emptyTitle}>No projects available yet</div>
          <div className={styles.emptySubtitle}>Create projects to begin tracking.</div>
        </div>
      ) : (
        <div>
          <h2 className={styles.sectionTitle} style={{ marginBottom: 12 }}>Projects</h2>
          <div className={styles.projectList}>
            {projects.map(project => {
              const progress = project.totalTasks === 0
                ? 0
                : Math.round((project.completedTasks / project.totalTasks) * 100);
              return (
                <div key={project.id} className={styles.projectCard}>
                  <div className={styles.projectHeader}>
                    <h3 className={styles.projectName}>{project.name}</h3>
                    <span className={styles.projectMeta}>{project.teamName}</span>
                  </div>
                  <p className={styles.projectDescription}>
                    {project.description ?? 'No description yet.'}
                  </p>
                  <div className={styles.projectProgressRow}>
                    <div className={styles.projectProgressBar}>
                      <div
                        className={styles.projectProgressFill}
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                    <div className={styles.progressText}>{progress}% done</div>
                  </div>
                  <div className={styles.statusGrid}>
                    <span>Todo: {project.todoTasks}</span>
                    <span>In progress: {project.inProgressTasks}</span>
                    <span>Done: {project.completedTasks}</span>
                  </div>
                  <div className={styles.teamMembers}>
                    Team members ({project.teamMembers.length})
                  </div>
                  <div className={styles.memberList}>
                    {project.teamMembers.map(member => (
                      <div key={member.id} className={styles.memberChip}>
                        {member.full_name ?? member.email}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {showAddModal && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
        }}>
          <div style={{
            background: '#fff', borderRadius: 16, padding: 32,
            width: '100%', maxWidth: 420,
            boxShadow: '0 8px 32px rgba(108,62,182,0.2)',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: '#1C1C1E' }}>
                Add new member
              </h2>
              <button
                onClick={() => { setShowAddModal(false); setCreateError(null); }}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6E6E73' }}
              >
                <X size={18} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="form-field">
                <label className="form-label">Full name</label>
                <input
                  className="form-input"
                  type="text"
                  placeholder="Full name"
                  value={newUserForm.full_name}
                  onChange={e => setNewUserForm(p => ({ ...p, full_name: e.target.value }))}
                />
              </div>
              <div className="form-field">
                <label className="form-label">Email</label>
                <input
                  className="form-input"
                  type="email"
                  placeholder="email@university.edu"
                  value={newUserForm.email}
                  onChange={e => setNewUserForm(p => ({ ...p, email: e.target.value }))}
                />
              </div>
              <div className="form-field">
                <label className="form-label">Role</label>
                <select
                  className="form-input"
                  value={newUserForm.role}
                  onChange={e => setNewUserForm(p => ({ ...p, role: e.target.value }))}
                >
                  <option value="student">Student</option>
                </select>
              </div>
              {createError && <p className="form-error">{createError}</p>}
            </div>

            <div style={{ display: 'flex', gap: 10, marginTop: 24 }}>
              <button
                onClick={() => { setShowAddModal(false); setCreateError(null); }}
                style={{
                  flex: 1, padding: '10px', background: '#F5F5F7',
                  border: 'none', borderRadius: 8, fontSize: 14,
                  fontWeight: 600, cursor: 'pointer', color: '#6E6E73',
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleCreateUser}
                disabled={createLoading || !newUserForm.full_name || !newUserForm.email}
                className="btn btn-primary"
                style={{ flex: 2, opacity: createLoading ? 0.7 : 1 }}
              >
                {createLoading ? 'Creating…' : 'Create account'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}