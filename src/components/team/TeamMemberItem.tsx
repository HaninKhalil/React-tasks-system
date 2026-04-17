import { X } from 'lucide-react';
import styles from '../../styles/TeamManagement.module.css';
import type { TeamMember } from '../../hooks/useTeamManagementData';

import { useTeamManagement } from '../../context/TeamManagementContext';

interface Props {
    teamId: string;
    member: TeamMember;
}

export default function TeamMemberItem({ teamId, member }: Props) {
    const { user, isLeaderOfAny, handleSetLeader, handleRemoveMember } = useTeamManagement();
    const name = member.full_name ?? member.email;
    const initials = name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

    const isLeader = member.team_role === 'leader';

    return (
        <div className={`${styles.memberCard} ${isLeader ? styles.memberCardLeader : ''}`}>
            <div className={styles.memberInfo}>
                <div className={`${styles.memberAvatar} ${isLeader ? styles.memberAvatarLeader : ''}`}>
                    {isLeader ? '👑' : initials}
                </div>
                <div style={{ minWidth: 0, flex: 1 }}>
                    <div className={styles.memberName}>{name}</div>
                    <div className={styles.memberEmail}>
                        {isLeader
                            ? <span className={styles.leaderBadge}>Leader</span>
                            : 'Member'
                        }
                    </div>
                </div>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
                {member.team_role !== 'leader' && (user?.role === 'instructor' || isLeaderOfAny) && (
                    <button
                        onClick={() => handleSetLeader(teamId, member.id)}
                        className="btn btn-sm"
                        style={{ fontSize: 11, padding: '4px 10px', color: 'var(--color-primary)' }}
                    >
                        Set leader
                    </button>
                )}
                {(user?.role === 'instructor' || isLeaderOfAny) && (
                    <button
                        onClick={() => {
                            if (window.confirm(`Remove ${name} from this team?`))
                                handleRemoveMember(teamId, member.id);
                        }}
                        className={`btn btn-sm ${styles.removeBtn}`}
                        title="Remove member"
                    >
                        <X size={13} />
                    </button>
                )}
            </div>
        </div>
    );
}
