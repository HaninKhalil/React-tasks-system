import { useMemo, useState } from 'react';
import { Users, AlertCircle, Plus, User, TrendingUp, Archive, Trash2 } from 'lucide-react';
import styles from '../styles/TeamManagement.module.css';
import { useTeamManagementData } from '../hooks/useTeamManagementData';
import type { TeamWithMembers } from '../hooks/useTeamManagementData';
import TeamCard from '../components/team/TeamCard';
import TeamManagementContext from '../context/TeamManagementContext';
import Toast from '../components/task-detail/Toast';
import StatCard from '../components/dashboard/StatCard';
import PageLoader from '../components/common/PageLoader';

export default function TeamManagement() {
    const {
        teams,
        filteredTeams,
        allUsers,
        selectedUsersForTeam,
        setSelectedUsersForTeam,
        searchQueries,
        setSearchQueries,
        teamSearchQuery,
        setTeamSearchQuery,
        teamViewMode,
        setTeamViewMode,
        isLoading,
        error,
        newTeamName,
        setNewTeamName,
        newTeamSelectedStudents,
        setNewTeamSelectedStudents,
        isCreatingTeam,
        user,
        isLeaderOfAny,
        toggleExpandTeam,
        handleCreateTeam,
        handleDeleteTeam,
        handleUnarchiveTeam,
        handlePermanentDeleteTeam,
        handleAddMembersToTeam,
        handleSetLeader,
        handleRemoveMember,
        updatingTeamId,
        toast,
        setToast,
        loadTeams
    } = useTeamManagementData();
    const [archiveTarget, setArchiveTarget] = useState<TeamWithMembers | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<TeamWithMembers | null>(null);

    const totalMembers = useMemo(() => teams.reduce((sum: number, t: TeamWithMembers) => sum + t.teamMembers.length, 0), [teams]);
    const avgTeamSize = useMemo(() => teams.length > 0 ? Math.round((totalMembers / teams.length) * 10) / 10 : 0, [teams, totalMembers]);
    const largestTeam = useMemo(() => teams.length > 0 ? Math.max(...teams.map((t: TeamWithMembers) => t.teamMembers.length)) : 0, [teams]);

    const [showCreateModal, setShowCreateModal] = useState(false);

    if (isLoading) return <PageLoader message="Loading team data..." />;

    if (error) {
        if (error.includes('do not have permission')) {
            return (
                <div className={styles.container}>
                    <div className="form-error">{error}</div>
                </div>
            );
        }

        return (
            <div className={styles.container}>
                <div className="empty-state">
                    <AlertCircle size={48} color="var(--color-danger)" style={{ marginBottom: '16px' }} />
                    <h2 style={{ marginBottom: '8px', color: 'var(--color-danger)' }}>Error Loading Teams</h2>
                    <p style={{ color: 'var(--color-gray)', marginBottom: '24px' }}>{error}</p>
                    <button onClick={loadTeams} className="btn btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                        Retry
                    </button>
                </div>
            </div>
        );
    }

    const contextValue = {
        user,
        isLeaderOfAny,
        allUsers,
        selectedUsersForTeam,
        setSelectedUsersForTeam,
        searchQueries,
        setSearchQueries,
        toggleExpandTeam,
        requestArchiveTeam: setArchiveTarget,
        requestPermanentDeleteTeam: setDeleteTarget,
        handleUnarchiveTeam,
        handleAddMembersToTeam,
        handleSetLeader,
        handleRemoveMember,
        updatingTeamId,
        toast,
        setToast
    };



    return (
        <TeamManagementContext.Provider value={contextValue}>
            <div className={styles.container}>
                <div className={styles.header}>
                    <div className={styles.headerRow}>
                        <div className="animate-fade-up">
                            <h1 className={styles.headerTitle}>Team Management</h1>
                            <p className={styles.headerSubtitle}>
                                Organize members and manage hierarchies across the system.
                            </p>
                        </div>
                    </div>
                </div>

                <div className={`${styles.statsRow} animate-fade-up delay-1`}>
                    <StatCard icon={Users} value={teams.length} label="Total Teams" variant="purple" delay={100} />
                    <StatCard icon={User} value={totalMembers} label="Assigned Members" variant="blue" delay={200} />
                    <StatCard icon={TrendingUp} value={avgTeamSize} label="Avg Team Size" variant="green" delay={300} />
                    <StatCard icon={TrendingUp} value={largestTeam} label="Largest Team" variant="coral" delay={400} />
                </div>

                {toast && (
                    <Toast
                        message={toast.message}
                        type={toast.type}
                        onClose={() => setToast(null)}
                    />
                )}

                <div className={styles.viewToolbar}>
                    <div className={styles.leftSection}>
                        <button
                            className="btn btn-primary"
                            onClick={() => setShowCreateModal(true)}
                        >
                            <Plus size={16} />
                            Create Team
                        </button>
                    </div>

                    <div className={styles.rightSection}>
                        <div className={styles.viewToggle}>

                            <button
                                className={`${styles.viewToggleBtn} ${teamViewMode === 'active' ? styles.viewToggleBtnActive : ''}`}
                                onClick={() => setTeamViewMode('active')}
                            >
                                Active teams
                            </button>
                            <button
                                className={`${styles.viewToggleBtn} ${teamViewMode === 'archived' ? styles.viewToggleBtnActive : ''}`}
                                onClick={() => setTeamViewMode('archived')}
                            >
                                Archived teams
                            </button>
                        </div>
                    </div>
                </div>


                {teams.length > 0 && (
                    <div style={{ marginBottom: 24 }}>
                        <input
                            type="text"
                            value={teamSearchQuery}
                            onChange={(e) => setTeamSearchQuery(e.target.value)}
                            placeholder="Search teams by name..."
                            className="form-input"
                        />
                    </div>
                )}

                {teams.length === 0 ? (
                    <div className={styles.emptyState}>
                        {teamViewMode === 'archived'
                            ? <Archive size={32} color="var(--color-gray-soft)" />
                            : <Users size={32} color="var(--color-gray-soft)" />
                        }
                        <p className={styles.emptyTitle}>{teamViewMode === 'archived' ? 'No archived teams' : 'No teams found'}</p>
                        <p className={styles.emptySubtitle}>
                            {teamViewMode === 'archived'
                                ? 'Archived teams will appear here so you can review or unarchive them.'
                                : 'Teams need to be created by an instructor first.'
                            }
                        </p>
                    </div>
                ) : filteredTeams.length === 0 ? (
                    <div className={styles.emptyState}>
                        <Users size={32} color="var(--color-gray-soft)" />
                        <p className={styles.emptyTitle}>No matching teams</p>
                        <p className={styles.emptySubtitle}>
                            Clear your search or try a different term.
                        </p>
                    </div>
                ) : (
                    <div className={`${styles.projectList} animate-fade-up delay-3`}>
                        {filteredTeams.map((team: TeamWithMembers) => (
                            <TeamCard key={team.id} team={team} />
                        ))}
                    </div>
                )}

                {archiveTarget && (
                    <div className={styles.modalOverlay} onClick={() => setArchiveTarget(null)}>
                        <div className={styles.modalCard} onClick={(e) => e.stopPropagation()}>
                            <div className={styles.modalIcon}>
                                <Archive size={18} />
                            </div>
                            <h2 className={styles.modalTitle}>Archive team</h2>
                            <p className={styles.modalText}>
                                Archive <strong>{archiveTarget.name}</strong>? Projects, tasks, and memberships will be preserved and you can unarchive this team later.
                            </p>
                            <div className={styles.modalActions}>
                                <button className={styles.modalBtnSecondary} onClick={() => setArchiveTarget(null)}>
                                    Cancel
                                </button>
                                <button
                                    className={styles.modalBtnDanger}
                                    onClick={async () => {
                                        const targetId = archiveTarget.id;
                                        setArchiveTarget(null);
                                        await handleDeleteTeam(targetId);
                                    }}
                                >
                                    Archive team
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {showCreateModal && (
                    <div className={styles.modalOverlay} onClick={() => setShowCreateModal(false)}>
                        <div className={styles.modalCard} onClick={(e) => e.stopPropagation()}>
                            <h2 className={styles.modalTitle}>Create Team</h2>

                            <form
                                onSubmit={async (e) => {
                                    await handleCreateTeam(e);
                                    setShowCreateModal(false);
                                }}
                                className={styles.createTeamForm}
                            >
                                <div className={styles.createTeamRow}>
                                    <input
                                        type="text"
                                        value={newTeamName}
                                        onChange={(e) => setNewTeamName(e.target.value)}
                                        placeholder="Team name..."
                                        className="form-input"
                                        required
                                    />
                                    <button
                                        type="submit"
                                        disabled={isCreatingTeam || !newTeamName.trim() || newTeamSelectedStudents.length === 0}
                                        className="btn btn-primary"
                                    >
                                        {isCreatingTeam ? 'Creating...' : 'Create'}
                                    </button>
                                </div>

                                <div className={styles.studentSelection}>
                                    <div className={styles.studentSelectionHeader}>
                                        <span className={styles.studentCount}>
                                            {newTeamSelectedStudents.length} selected
                                        </span>
                                    </div>

                                    <div className={styles.studentList}>
                                        {allUsers.map(student => {
                                            const isSelected = newTeamSelectedStudents.includes(student.id);
                                            return (
                                                <div
                                                    key={student.id}
                                                    className={`${styles.studentItem} ${isSelected ? styles.studentItemSelected : ''}`}
                                                    onClick={() => {
                                                        setNewTeamSelectedStudents(prev =>
                                                            isSelected
                                                                ? prev.filter(id => id !== student.id)
                                                                : [...prev, student.id]
                                                        );
                                                    }}
                                                >
                                                    <input type="checkbox" checked={isSelected} readOnly />
                                                    <div className={styles.studentInfo}>
                                                        <div className={styles.memberName}>{student.full_name ?? 'Unknown'}</div>
                                                        <div className={styles.memberEmail}>{student.email}</div>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            </form>

                            <div className={styles.modalActions}>
                                <button
                                    className={styles.modalBtnSecondary}
                                    onClick={() => setShowCreateModal(false)}
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {deleteTarget && (
                    <div className={styles.modalOverlay} onClick={() => setDeleteTarget(null)}>
                        <div className={styles.modalCard} onClick={(e) => e.stopPropagation()}>
                            <div className={`${styles.modalIcon} ${styles.modalIconDanger}`}>
                                <Trash2 size={18} />
                            </div>
                            <h2 className={styles.modalTitle}>Delete team permanently</h2>
                            <p className={styles.modalText}>
                                Delete <strong>{deleteTarget.name}</strong> permanently? This team and corresponding projects tied to it will be permanently deleted.
                            </p>
                            <div className={styles.modalActions}>
                                <button className={styles.modalBtnSecondary} onClick={() => setDeleteTarget(null)}>
                                    Cancel
                                </button>
                                <button
                                    className={styles.modalBtnDanger}
                                    onClick={async () => {
                                        const targetId = deleteTarget.id;
                                        setDeleteTarget(null);
                                        await handlePermanentDeleteTeam(targetId);
                                    }}
                                >
                                    Delete permanently
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </TeamManagementContext.Provider>
    );
}
