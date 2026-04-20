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

  // Mini line chart — points: [todo, inProgress, done]
  const chartW = 180;
  const chartH = 48;
  const maxVal = Math.max(project.todoTasks, project.inProgressTasks, project.completedTasks, 1);
  const pts = [
    { x: 0,         y: project.todoTasks },
    { x: chartW / 2, y: project.inProgressTasks },
    { x: chartW,    y: project.completedTasks },
  ];
  const toSvg = (p: { x: number; y: number }) =>
    `${p.x},${chartH - (p.y / maxVal) * (chartH - 8) - 4}`;
  const polyline = pts.map(toSvg).join(' ');
  // Filled area
  const areaPath = `M${toSvg(pts[0])} L${toSvg(pts[1])} L${toSvg(pts[2])} L${chartW},${chartH} L0,${chartH} Z`;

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

          {/* Mini line chart */}
          <div className={styles.miniChartWrap}>
            <svg width={chartW} height={chartH} viewBox={`0 0 ${chartW} ${chartH}`} style={{ overflow: 'visible' }}>
              {/* Filled area under the line */}
              <defs>
                <linearGradient id={`grad-${index}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={palette.accent} stopOpacity="0.25" />
                  <stop offset="100%" stopColor={palette.accent} stopOpacity="0.02" />
                </linearGradient>
              </defs>
              <path d={areaPath} fill={`url(#grad-${index})`} />
              {/* Line */}
              <polyline
                points={polyline}
                fill="none"
                stroke={palette.accent}
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Dots */}
              {pts.map((p, i) => (
                <circle key={i} cx={p.x} cy={parseFloat(toSvg(p).split(',')[1])} r="4"
                  fill="#fff" stroke={palette.accent} strokeWidth="2" />
              ))}
            </svg>
            {/* X-axis labels */}
            <div className={styles.miniChartLabels}>
              <span>Todo ({project.todoTasks})</span>
              <span>In Progress ({project.inProgressTasks})</span>
              <span>Done ({project.completedTasks})</span>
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
