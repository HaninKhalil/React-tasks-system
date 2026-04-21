import { useMemo } from 'react';
import { Users, AlertCircle, Plus, User, TrendingUp } from 'lucide-react';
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
        handleRemoveMember,
        updatingTeamId,
        toast,
        setToast,
        loadTeams
    } = useTeamManagementData();

    const totalMembers = useMemo(() => teams.reduce((sum: number, t: TeamWithMembers) => sum + t.teamMembers.length, 0), [teams]);
    const avgTeamSize = useMemo(() => teams.length > 0 ? Math.round((totalMembers / teams.length) * 10) / 10 : 0, [teams, totalMembers]);
    const largestTeam = useMemo(() => teams.length > 0 ? Math.max(...teams.map((t: TeamWithMembers) => t.teamMembers.length)) : 0, [teams]);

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
        handleDeleteTeam,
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



                {user?.role === 'instructor' && (
                    <form onSubmit={handleCreateTeam} className={`${styles.createTeamForm} animate-fade-up delay-2`}>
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
                    <div className={`${styles.projectList} animate-fade-up delay-3`}>
                        {filteredTeams.map((team: TeamWithMembers) => (
                            <TeamCard key={team.id} team={team} />
                        ))}
                    </div>
                )}
            </div>
        </TeamManagementContext.Provider>
    );
}