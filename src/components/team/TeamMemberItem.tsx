import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X } from 'lucide-react';
import styles from '../../styles/TeamManagement.module.css';
import type { TeamMember } from '../../hooks/useTeamManagementData';

import { useTeamManagement } from '../../context/TeamManagementContext';

interface Props {
    teamId: string;
    member: TeamMember;
}

export default function TeamMemberItem({ teamId, member }: Props) {
    const navigate = useNavigate();
    const { user, isLeaderOfAny, handleSetLeader, handleRemoveMember, updatingTeamId } = useTeamManagement();
    const [confirmRemove, setConfirmRemove] = useState(false);
    const name = member.full_name ?? member.email;
    const initials = name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

    const isLeader = member.team_role === 'leader';

    return (
        <div className={`${styles.memberCard} ${isLeader ? styles.memberCardLeader : ''}`}>
            <div 
                className={styles.memberInfo} 
                style={{ cursor: 'pointer' }} 
                onClick={() => navigate(`/workload/${member.id}`)}
                title={`View ${name}'s profile`}
            >
                <div className={`${styles.memberAvatar} ${isLeader ? styles.memberAvatarLeader : ''}`}>
                    {isLeader ? '👑' : member.avatar
                        ? <img src={member.avatar} alt={name} style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
                        : initials}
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
                        disabled={updatingTeamId === teamId}
                    >
                        Set leader
                    </button>
                )}
                {(user?.role === 'instructor' || isLeaderOfAny) && (
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            if (!confirmRemove) {
                                setConfirmRemove(true);
                                setTimeout(() => setConfirmRemove(false), 3000);
                            } else {
                                handleRemoveMember(teamId, member.id);
                                setConfirmRemove(false);
                            }
                        }}
                        className={`btn btn-sm ${styles.removeBtn}`}
                        title="Remove member"
                        style={{
                            backgroundColor: confirmRemove ? '#fee' : '',
                            color: confirmRemove ? '#c53030' : ''
                        }}
                        disabled={updatingTeamId === teamId}
                    >
                        {confirmRemove ? <span style={{fontSize: 11, fontWeight: 'bold'}}>Confirm</span> : <X size={13} />}
                    </button>
                )}
            </div>
        </div>
    );
}
