import { FolderOpen, Users, UserCheck, GraduationCap, CheckSquare, TrendingUp } from 'lucide-react';
import styles from '../../styles/InstructorManagement.module.css';

interface Props {
  stats: {
    projectCount: number;
    teamCount: number;
    memberCount: number;
    taskCount: number;
    taskDonePercent: number;
  };
  totalMembersCount: number;
}

const STAT_CONFIG = [
  {
    key: 'projectCount' as const,
    label: 'Projects',
    suffix: '',
    icon: FolderOpen,
    gradient: 'linear-gradient(135deg, #6c63ff 0%, #48c6ef 100%)',
    barColor: 'rgba(255,255,255,0.55)',
    getBar: (s: Props['stats'], total: number) => Math.min((s.projectCount / Math.max(total, 10)) * 100, 100),
  },
  {
    key: 'teamCount' as const,
    label: 'Teams',
    suffix: '',
    icon: Users,
    gradient: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
    barColor: 'rgba(255,255,255,0.55)',
    getBar: (s: Props['stats']) => Math.min((s.teamCount / 10) * 100, 100),
  },
  {
    key: 'memberCount' as const,
    label: 'Assigned Members',
    suffix: '',
    icon: UserCheck,
    gradient: 'linear-gradient(135deg, #f7971e 0%, #ffd200 100%)',
    barColor: 'rgba(255,255,255,0.55)',
    getBar: (s: Props['stats'], total: number) => Math.min((s.memberCount / Math.max(total, 1)) * 100, 100),
  },
  {
    key: 'totalStudents' as const,
    label: 'Total Students',
    suffix: '',
    icon: GraduationCap,
    gradient: 'linear-gradient(135deg, #f953c6 0%, #b91d73 100%)',
    barColor: 'rgba(255,255,255,0.55)',
    getBar: (_s: Props['stats'], total: number) => Math.min((total / 50) * 100, 100),
  },
  {
    key: 'taskCount' as const,
    label: 'Total Tasks',
    suffix: '',
    icon: CheckSquare,
    gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
    barColor: 'rgba(255,255,255,0.55)',
    getBar: (s: Props['stats']) => Math.min((s.taskCount / 50) * 100, 100),
  },
  {
    key: 'taskDonePercent' as const,
    label: 'Done Rate',
    suffix: '%',
    icon: TrendingUp,
    gradient: 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
    barColor: 'rgba(255,255,255,0.55)',
    getBar: (s: Props['stats']) => s.taskDonePercent,
  },
];

export default function InstructorStats({ stats, totalMembersCount }: Props) {
  return (
    <div className={styles.statsGrid}>
      {STAT_CONFIG.map(({ key, label, suffix, icon: Icon, gradient, barColor, getBar }) => {
        const value = key === 'totalStudents' ? totalMembersCount : stats[key as keyof typeof stats];
        const barPct = Math.round(getBar(stats, totalMembersCount));

        return (
          <div key={key} className={styles.statsCard} style={{ background: gradient }}>
            {/* Watermark icon */}
            <div className={styles.statsIconWatermark}>
              <Icon size={64} />
            </div>

            <div className={styles.statsLabel}>{label}</div>
            <div className={styles.statsValue}>
              {value}{suffix}
            </div>
          </div>
        );
      })}
    </div>
  );
}
