import styles from '../../styles/InstructorManagement.module.css';

interface Member {
  id: string;
  full_name: string | null;
  email: string;
}

export interface ProjectWithStats {
  id: string;
  name: string;
  teamName: string;
  description: string | null;
  todoTasks: number;
  inProgressTasks: number;
  completedTasks: number;
  totalTasks: number;
  teamMembers: Member[];
}

interface Props {
  project: ProjectWithStats;
  index?: number;
}

const PALETTES = [
  { card: 'linear-gradient(135deg, #eef2ff 0%, #e0e7ff 100%)', accent: '#4f46e5', badge: 'rgba(79,70,229,0.12)', badgeText: '#4338ca', track: 'rgba(79,70,229,0.15)' },
  { card: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)', accent: '#16a34a', badge: 'rgba(22,163,74,0.12)', badgeText: '#15803d', track: 'rgba(22,163,74,0.15)' },
  { card: 'linear-gradient(135deg, #fff7ed 0%, #ffedd5 100%)', accent: '#ea580c', badge: 'rgba(234,88,12,0.12)', badgeText: '#c2410c', track: 'rgba(234,88,12,0.15)' },
  { card: 'linear-gradient(135deg, #fdf4ff 0%, #fae8ff 100%)', accent: '#a21caf', badge: 'rgba(162,28,175,0.12)', badgeText: '#86198f', track: 'rgba(162,28,175,0.15)' },
  { card: 'linear-gradient(135deg, #ecfeff 0%, #cffafe 100%)', accent: '#0891b2', badge: 'rgba(8,145,178,0.12)', badgeText: '#0e7490', track: 'rgba(8,145,178,0.15)' },
];

export default function ProjectTrackerCard({ project, index = 0 }: Props) {
  const progress = project.totalTasks === 0
    ? 0
    : Math.round((project.completedTasks / project.totalTasks) * 100);

  const palette = PALETTES[index % PALETTES.length];

  // SVG circular graph
  const radius = 38;
  const strokeWidth = 7;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (progress / 100) * circumference;

  const getPct = (val: number) => project.totalTasks > 0 ? (val / project.totalTasks) * 100 : 0;
  const todoPct = getPct(project.todoTasks);
  const progPct = getPct(project.inProgressTasks);
  const donePct = getPct(project.completedTasks);

  return (
    <div className={styles.projectCard} style={{ background: palette.card }}>
      <div className={styles.projectCardInner}>
        {/* Left: info */}
        <div className={styles.projectCardInfo}>
          <div className={styles.projectHeader}>
            <h3 className={styles.projectName}>{project.name}</h3>
            <span className={styles.projectMeta} style={{ background: palette.badge, color: palette.badgeText }}>
              {project.teamName}
            </span>
          </div>
          <p className={styles.projectDescription}>
            {project.description ?? 'No description yet.'}
          </p>

          {/* Horizontal Progress Bars */}
          <div className={styles.miniChartWrap}>
            <div className={styles.barRow}>
              <span className={styles.barLabel}>Todo</span>
              <div className={styles.barTrack}>
                <div className={`${styles.barFill} ${styles.barTodo}`} style={{ width: `${todoPct}%` }} />
              </div>
              <span className={styles.barValue}>{project.todoTasks}</span>
            </div>
            <div className={styles.barRow}>
              <span className={styles.barLabel}>In Progress</span>
              <div className={styles.barTrack}>
                <div className={`${styles.barFill} ${styles.barInProgress}`} style={{ width: `${progPct}%` }} />
              </div>
              <span className={styles.barValue}>{project.inProgressTasks}</span>
            </div>
            <div className={styles.barRow}>
              <span className={styles.barLabel}>Done</span>
              <div className={styles.barTrack}>
                <div className={`${styles.barFill} ${styles.barDone}`} style={{ width: `${donePct}%` }} />
              </div>
              <span className={styles.barValue}>{project.completedTasks}</span>
            </div>
          </div>

          <div className={styles.teamMembers}>
            Team members ({project.teamMembers.length})
          </div>
          <div className={styles.memberList}>
            {project.teamMembers.map(member => (
              <div key={member.id} className={styles.memberChip} style={{ background: palette.badge, color: palette.badgeText }}>
                {member.full_name ?? member.email}
              </div>
            ))}
          </div>
        </div>

        {/* Right: circular graph */}
        <div className={styles.projectCardGraph}>
          <svg width="96" height="96" viewBox="0 0 96 96">
            <circle cx="48" cy="48" r={radius} fill="none" stroke={palette.track} strokeWidth={strokeWidth} />
            <circle
              cx="48" cy="48" r={radius}
              fill="none"
              stroke={palette.accent}
              strokeWidth={strokeWidth}
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              strokeLinecap="round"
              transform="rotate(-90 48 48)"
              style={{ transition: 'stroke-dashoffset 0.9s ease' }}
            />
          </svg>
          <div className={styles.graphLabel}>
            <span className={styles.graphPct} style={{ color: palette.accent }}>{progress}%</span>
            <span className={styles.graphSub}>done</span>
          </div>
        </div>
      </div>
    </div>
  );
}
