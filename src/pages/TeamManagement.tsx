import { Users, AlertCircle, Plus } from 'lucide-react';
import styles from '../styles/TeamManagement.module.css';
import { useTeamManagementData } from '../hooks/useTeamManagementData';
import TeamCard from '../components/team/TeamCard';
import TeamManagementContext from '../context/TeamManagementContext';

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
        isLoading,
        error,
        newTeamName,
        setNewTeamName,
        isCreatingTeam,
        user,
        isLeaderOfAny,
        toggleExpandTeam,
        handleCreateTeam,
        handleDeleteTeam,
        handleAddMembersToTeam,
        handleSetLeader,
        handleRemoveMember
    } = useTeamManagementData();

    if (isLoading) {
        return (
            <div className={styles.loadingWrapper}>
                <div className={styles.loadingText}>Loading team management…</div>
            </div>
        );
    }

    if (error?.includes('do not have permission')) {
        return (
            <div className={styles.container}>
                <div className="form-error">{error}</div>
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
        handleDeleteTeam,
        handleAddMembersToTeam,
        handleSetLeader,
        handleRemoveMember,
    };

    return (
        <TeamManagementContext.Provider value={contextValue}>
            <div className={styles.container}>
                <div className={styles.header}>
                    <div className={styles.headerRow}>
                        <div>
                            <h1 className={styles.headerTitle}>Team Management</h1>
                            <p className={styles.headerSubtitle}>
                                Manage teams and assign members
                            </p>
                        </div>
                        <div style={{ display: 'flex', gap: 16 }}>
                            <div className={styles.statsCard}>
                                <div className={styles.statsLabel}>Teams</div>
                                <div className={styles.statsValue}>{teams.length}</div>
                            </div>
                            <div className={styles.statsCard}>
                                <div className={styles.statsLabel}>Members</div>
                                <div className={styles.statsValue}>
                                    {teams.reduce((sum, t) => sum + t.teamMembers.length, 0)}
                                </div>
                            </div>
                            <div className={styles.statsCard}>
                                <div className={styles.statsLabel}>Students</div>
                                <div className={styles.statsValue}>{allUsers.length}</div>
                            </div>
                        </div>
                    </div>
                </div>

                {error && !error.includes('do not have permission') && (
                    <div className={styles.errorBanner}>
                        <AlertCircle size={14} style={{ marginTop: 2 }} />
                        {error}
                    </div>
                )}

                {user?.role === 'instructor' && (
                    <form onSubmit={handleCreateTeam} className={styles.createTeamForm}>
                        <input
                            type="text"
                            value={newTeamName}
                            onChange={(e) => setNewTeamName(e.target.value)}
                            placeholder="New team name..."
                            className="form-input"
                            style={{ flex: 1, margin: 0 }}
                            required
                        />
                        <button type="submit" disabled={isCreatingTeam || !newTeamName.trim()} className="btn btn-primary" style={{ display: 'flex', gap: '6px', alignItems: 'center', margin: 0 }}>
                            <Plus size={16} /> {isCreatingTeam ? 'Creating...' : 'Create Team'}
                        </button>
                    </form>
                )}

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
                        <Users size={32} color="var(--color-gray-soft)" />
                        <p className={styles.emptyTitle}>No teams found</p>
                        <p className={styles.emptySubtitle}>
                            Teams need to be created by an instructor first.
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
                    <div className={styles.projectList}>
                        {filteredTeams.map(team => (
                            <TeamCard key={team.id} team={team} />
                        ))}
                    </div>
                )}
            </div>
        </TeamManagementContext.Provider>
    );
}