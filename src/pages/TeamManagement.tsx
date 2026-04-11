import { Users, ChevronDown, X, AlertCircle, Plus, Trash2 } from 'lucide-react';
import styles from '../styles/TeamManagement.module.css';
import { useTeamManagementData } from '../hooks/useTeamManagementData';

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

    return (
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
                            <div className={styles.statsLabel}>Students</div>
                            <div className={styles.statsValue}>{allUsers.length}</div>
                        </div>
                    </div>
                </div>
            </div>

            {error && !error.includes('do not have permission') && (
                <div className={styles.errorBanner} style={{ marginBottom: 16, display: 'flex', gap: 8, padding: 12, background: '#fef2f2', color: '#b91c1c', borderRadius: 8 }}>
                    <AlertCircle size={14} style={{ marginTop: 2 }} />
                    {error}
                </div>
            )}

            {user?.role === 'instructor' && (
                <form onSubmit={handleCreateTeam} style={{ display: 'flex', gap: '10px', marginBottom: '24px', alignItems: 'center', background: 'white', padding: '16px', borderRadius: '12px', border: '1px solid var(--color-gray-soft)' }}>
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
                        <div key={team.id} className={styles.projectCard}>
                            <div className={styles.projectHeaderBtn} style={{ cursor: 'default' }}>
                                <div className={styles.projectHeaderLeft} style={{ cursor: 'pointer' }} onClick={() => toggleExpandTeam(team.id)}>
                                    <div className={styles.projectHeaderIcon}>
                                        <Users size={16} color="var(--color-primary)" />
                                    </div>
                                    <div>
                                        <div className={styles.projectName}>{team.name}</div>
                                        <div className={styles.projectMeta}>
                                            {team.teamMembers.length} member{team.teamMembers.length !== 1 ? 's' : ''}
                                        </div>
                                    </div>
                                </div>
                                
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    {user?.role === 'instructor' && (
                                        <button 
                                            onClick={() => handleDeleteTeam(team.id)} 
                                            className={`btn btn-sm ${styles.removeBtn}`}
                                            title="Delete Team"
                                            style={{ zIndex: 10, position: 'relative' }}
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    )}
                                    <button onClick={() => toggleExpandTeam(team.id)} style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}>
                                        <ChevronDown
                                            size={16}
                                            className={`${styles.projectChevron} ${team.isExpanded ? styles.projectChevronExpanded : ''}`}
                                        />
                                    </button>
                                </div>
                            </div>

                            {team.isExpanded && (
                                <div className={styles.projectBody}>
                                    <div className={styles.sectionLabel}>
                                        Team members ({team.teamMembers.length})
                                    </div>

                                    {team.teamMembers.length === 0 ? (
                                        <div className={styles.noMembers}>No members yet</div>
                                    ) : (
                                        <div className={styles.membersGrid}>
                                            {team.teamMembers.sort((a, _b) => a.team_role === 'leader' ? -1 : 1).map(member => {
                                                const name = member.full_name ?? member.email;
                                                const initials = name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
                                                return (
                                                    <div key={member.id} className={styles.memberCard}>
                                                        <div className={styles.memberInfo}>
                                                            <div className={styles.memberAvatar}>{initials}</div>
                                                            <div style={{ minWidth: 0, flex: 1 }}>
                                                                <div className={styles.memberName}>{name}</div>
                                                                <div className={styles.memberEmail}>
                                                                    {member.team_role === 'leader'
                                                                        ? <span style={{ color: 'var(--color-primary)', fontWeight: 700 }}>Leader</span>
                                                                        : 'Member'
                                                                    }
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div style={{ display: 'flex', gap: 6 }}>
                                                            {member.team_role !== 'leader' && (user?.role === 'instructor' || isLeaderOfAny) && (
                                                                <button
                                                                    onClick={() => handleSetLeader(team.id, member.id)}
                                                                    className="btn btn-sm"
                                                                    style={{ fontSize: 11, padding: '4px 10px', color: 'var(--color-primary)' }}
                                                                >
                                                                    Set leader
                                                                </button>
                                                            )}
                                                            <button
                                                                onClick={() => handleRemoveMember(team.id, member.id)}
                                                                className={`btn btn-sm ${styles.removeBtn}`}
                                                            >
                                                                <X size={13} />
                                                            </button>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    )}

                                    <div className={styles.addMemberSection}>
                                        <div className={styles.sectionLabel}>
                                            Add members ({(selectedUsersForTeam[team.id] ?? []).length} selected)
                                        </div>
                                        <input
                                            type="text"
                                            value={searchQueries[team.id] ?? ''}
                                            onChange={e => setSearchQueries(prev => ({ ...prev, [team.id]: e.target.value }))}
                                            placeholder="Search by name or email"
                                            className="form-input"
                                            style={{ marginBottom: 8 }}
                                        />
                                        <div className={styles.studentList}>
                                            {(() => {
                                                const search = (searchQueries[team.id] ?? '').trim().toLowerCase();
                                                const filtered = allUsers
                                                    .filter(u => !team.teamMembers.some(m => m.id === u.id))
                                                    .filter(u => {
                                                        if (!search) return true;
                                                        return (
                                                            u.full_name?.toLowerCase().includes(search) ||
                                                            u.email.toLowerCase().includes(search)
                                                        );
                                                    });

                                                if (filtered.length === 0) {
                                                    return <div className={styles.noMembers}>No matching students found.</div>;
                                                }

                                                return filtered.map(student => {
                                                    const isSelected = (selectedUsersForTeam[team.id] ?? []).includes(student.id);
                                                    return (
                                                        <div
                                                            key={student.id}
                                                            className={`${styles.studentItem} ${isSelected ? styles.studentItemSelected : ''}`}
                                                            onClick={() => {
                                                                setSelectedUsersForTeam(prev => {
                                                                    const selected = prev[team.id] ?? [];
                                                                    return {
                                                                        ...prev,
                                                                        [team.id]: isSelected
                                                                            ? selected.filter(id => id !== student.id)
                                                                            : [...selected, student.id],
                                                                    };
                                                                });
                                                            }}
                                                        >
                                                            <input
                                                                type="checkbox"
                                                                checked={isSelected}
                                                                onChange={() => { }}
                                                                style={{ marginRight: 8, cursor: 'pointer' }}
                                                            />
                                                            <div>
                                                                <div className={styles.memberName}>{student.full_name ?? 'Unknown'}</div>
                                                                <div className={styles.memberEmail}>{student.email}</div>
                                                            </div>
                                                        </div>
                                                    );
                                                });
                                            })()}
                                        </div>
                                        <button
                                            onClick={() => handleAddMembersToTeam(team.id)}
                                            disabled={!(selectedUsersForTeam[team.id]?.length > 0)}
                                            className="btn btn-primary btn-full"
                                            style={{ marginTop: 10 }}
                                        >
                                            Add {(selectedUsersForTeam[team.id] ?? []).length || ''} member{(selectedUsersForTeam[team.id]?.length ?? 0) !== 1 ? 's' : ''}
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}