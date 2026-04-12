import { X } from 'lucide-react';
import styles from '../../styles/TeamManagement.module.css';
import type { TeamMember } from '../../hooks/useTeamManagementData';
import type { AppUser } from '../../types/auth';

interface Props {
    teamId: string;
    member: TeamMember;
    user: AppUser | null;
    isLeaderOfAny: boolean;
    handleSetLeader: (teamId: string, memberId: string) => void;
    handleRemoveMember: (teamId: string, memberId: string) => void;
}

export default function TeamMemberItem({
    teamId, member, user, isLeaderOfAny, handleSetLeader, handleRemoveMember
}: Props) {
    const name = member.full_name ?? member.email;
    const initials = name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

    return (
        <div className={styles.memberCard}>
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
                        onClick={() => handleSetLeader(teamId, member.id)}
                        className="btn btn-sm"
                        style={{ fontSize: 11, padding: '4px 10px', color: 'var(--color-primary)' }}
                    >
                        Set leader
                    </button>
                )}
                <button
                    onClick={() => handleRemoveMember(teamId, member.id)}
                    className={`btn btn-sm ${styles.removeBtn}`}
                >
                    <X size={13} />
                </button>
            </div>
        </div>
    );
}
