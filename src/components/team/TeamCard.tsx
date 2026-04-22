import { Users, ChevronDown, Archive, Undo2, Trash2 } from 'lucide-react';
import styles from '../../styles/TeamManagement.module.css';
import type { TeamWithMembers } from '../../hooks/useTeamManagementData';
import TeamMemberItem from './TeamMemberItem';
import AddMemberSection from './AddMemberSection';
import { useTeamManagement } from '../../context/TeamManagementContext';

interface Props {
    team: TeamWithMembers;
}

export default function TeamCard({ team }: Props) {
    const { 
        user, isLeaderOfAny, toggleExpandTeam, requestArchiveTeam, requestPermanentDeleteTeam, handleUnarchiveTeam, updatingTeamId
    } = useTeamManagement();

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
                            {team.created_at && ` • Added ${new Date(team.created_at).toLocaleDateString('en-US', {month: 'short', day: 'numeric', year: 'numeric'})}`}
                        </div>
                    </div>
                </div>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {user?.role === 'instructor' && (
                        <>
                            <button 
                                onClick={(e) => {
                                    e.stopPropagation();
                                    if (team.is_archived) {
                                        handleUnarchiveTeam(team.id);
                                        return;
                                    }
                                    requestArchiveTeam(team);
                                }}
                                className={team.is_archived ? styles.archiveBtnNeutral : styles.archiveBtn}
                                title={team.is_archived ? 'Unarchive Team' : 'Archive Team'}
                                style={{ zIndex: 10, position: 'relative' }}
                                disabled={updatingTeamId === team.id}
                            >
                                {team.is_archived ? <Undo2 size={15} /> : <Archive size={15} />}
                            </button>
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    requestPermanentDeleteTeam(team);
                                }}
                                className={styles.removeBtn}
                                title="Delete Team Permanently"
                                style={{ zIndex: 10, position: 'relative' }}
                                disabled={updatingTeamId === team.id}
                            >
                                <Trash2 size={15} />
                            </button>
                        </>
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
                            {team.teamMembers
                            .slice()
                            .sort((a, b) => (a.team_role === 'leader' ? -1 : 1) - (b.team_role === 'leader' ? -1 : 1))
                            .map(member => (
                                <TeamMemberItem 
                                    key={member.id}
                                    teamId={team.id}
                                    member={member}
                                />
                            ))}
                        </div>
                    )}

                    {!team.is_archived && (user?.role === 'instructor' || isLeaderOfAny) && (
                        <AddMemberSection team={team} />
                    )}
                </div>
            )}
        </div>
    );
}
