import { Users, ChevronDown, Trash2 } from 'lucide-react';
import styles from '../../styles/TeamManagement.module.css';
import type { TeamWithMembers, AllUsers } from '../../hooks/useTeamManagementData';
import type { AppUser } from '../../types/auth';
import TeamMemberItem from './TeamMemberItem';
import AddMemberSection from './AddMemberSection';

interface Props {
    team: TeamWithMembers;
    user: AppUser | null;
    isLeaderOfAny: boolean;
    searchQuery: string;
    setSearchQuery: (query: string) => void;
    allUsers: AllUsers[];
    selectedUsers: string[];
    setSelectedUsers: (updater: (prev: Record<string, string[]>) => Record<string, string[]>) => void;
    toggleExpandTeam: (id: string) => void;
    handleDeleteTeam: (id: string) => void;
    handleAddMembersToTeam: (id: string) => void;
    handleSetLeader: (teamId: string, memberId: string) => void;
    handleRemoveMember: (teamId: string, memberId: string) => void;
}

export default function TeamCard({
    team, user, isLeaderOfAny, searchQuery, setSearchQuery, allUsers, selectedUsers,
    setSelectedUsers, toggleExpandTeam, handleDeleteTeam, handleAddMembersToTeam,
    handleSetLeader, handleRemoveMember
}: Props) {
    return (
        <div className={styles.projectCard}>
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
                            {team.teamMembers.sort((a, _b) => a.team_role === 'leader' ? -1 : 1).map(member => (
                                <TeamMemberItem 
                                    key={member.id}
                                    teamId={team.id}
                                    member={member}
                                    user={user}
                                    isLeaderOfAny={isLeaderOfAny}
                                    handleSetLeader={handleSetLeader}
                                    handleRemoveMember={handleRemoveMember}
                                />
                            ))}
                        </div>
                    )}

                    <AddMemberSection 
                        team={team}
                        searchQuery={searchQuery}
                        setSearchQuery={setSearchQuery}
                        allUsers={allUsers}
                        selectedUsers={selectedUsers}
                        setSelectedUsers={setSelectedUsers}
                        handleAddMembersToTeam={handleAddMembersToTeam}
                    />
                </div>
            )}
        </div>
    );
}
