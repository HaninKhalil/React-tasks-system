import { Users, ChevronDown, Trash2 } from 'lucide-react';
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
        user, isLeaderOfAny, toggleExpandTeam, handleDeleteTeam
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
                        </div>
                    </div>
                </div>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {user?.role === 'instructor' && (
                        <button 
                            onClick={() => {
                                if (window.confirm(`Delete team "${team.name}"? This action cannot be undone.`))
                                    handleDeleteTeam(team.id);
                            }} 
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

                    {(user?.role === 'instructor' || isLeaderOfAny) && (
                        <AddMemberSection team={team} />
                    )}
                </div>
            )}
        </div>
    );
}
