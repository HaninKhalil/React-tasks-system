import { getInitials } from '../../utils/projectDetailHelpers';
import styles from '../../styles/project-detail/MemberFilter.module.css';

interface TeamMember {
  id: string;
  full_name: string | null;
  email: string;
  team_role: string; // Changed from 'leader' | 'member' to string
}

interface MemberFilterProps {
  teamMembers: TeamMember[];
  selectedMemberId: string | null;
  onSelectMember: (memberId: string | null) => void;
  canFilter: boolean;
}

export default function MemberFilter({
  teamMembers,
  selectedMemberId,
  onSelectMember,
  canFilter,
}: MemberFilterProps) {
  if (!canFilter) return null;

  return (
    <div className={styles.filterBar}>
      <button
        className={`${styles.memberFilter} ${!selectedMemberId ? styles.memberFilterActive : ''}`}
        onClick={() => onSelectMember(null)}
      >
        All
      </button>
      {teamMembers.map((m) => {
        const name = m.full_name ?? m.email;
        const initials = getInitials(name);
        const active = selectedMemberId === m.id;
        return (
          <button
            key={m.id}
            className={`${styles.memberFilter} ${active ? styles.memberFilterActive : ''}`}
            onClick={() => onSelectMember(active ? null : m.id)}
            title={name}
          >
            <span className={styles.memberFilterAv}>{initials}</span>
            <span className={styles.memberFilterName}>{name.split(' ')[0]}</span>
            {m.team_role === 'leader' && <span className={styles.leaderDot} />}
          </button>
        );
      })}
    </div>
  );
}