import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { PROGRESS_RING_GRADIENT } from '../../constants/projectDetail';
import styles from '../../styles/project-detail/ProjectHero.module.css';

interface ProjectHeroProps {
  projectName: string;
  description: string | null;
  total: number;
  done: number;
  overdue: number;
  pct: number;
  isLeader: boolean;
  projectId: string;
}

export default function ProjectHero({
  projectName,
  description,
  total,
  done,
  overdue,
  pct,
  isLeader,
  projectId,
}: ProjectHeroProps) {
  return (
    <div className={styles.hero}>
      <div className={styles.heroLeft}>
        <h1 className={styles.pageTitle}>{projectName}</h1>
        {description && (
          <p className={styles.subtitle}>{description}</p>
        )}
        <div className={styles.heroStats}>
          <div className={styles.heroStat}>
            <span className={styles.heroStatVal}>{total}</span>
            <span className={styles.heroStatLabel}>Tasks</span>
          </div>
          <div className={styles.heroStatDivider} />
          <div className={styles.heroStat}>
            <span className={styles.heroStatVal} style={{ color: '#1a7a52' }}>
              {done}
            </span>
            <span className={styles.heroStatLabel}>Done</span>
          </div>
          <div className={styles.heroStatDivider} />
          <div className={styles.heroStat}>
            <span
              className={styles.heroStatVal}
              style={{
                color: overdue > 0 ? '#C53030' : 'var(--color-text-secondary)',
              }}
            >
              {overdue}
            </span>
            <span className={styles.heroStatLabel}>Overdue</span>
          </div>
          <div className={styles.heroStatDivider} />
          <div className={styles.heroStat}>
            <span className={styles.heroStatVal} style={{ color: 'var(--color-primary)' }}>
              {pct}%
            </span>
            <span className={styles.heroStatLabel}>Complete</span>
          </div>
        </div>
      </div>

      <div className={styles.heroRight}>
        <div className={styles.progressRing}>
          <svg width="80" height="80" viewBox="0 0 80 80">
            <circle
              cx="40"
              cy="40"
              r="34"
              fill="none"
              stroke="rgba(79,106,245,.1)"
              strokeWidth="8"
            />
            <circle
              cx="40"
              cy="40"
              r="34"
              fill="none"
              stroke={`url(#${PROGRESS_RING_GRADIENT.id})`}
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={`${2 * Math.PI * 34}`}
              strokeDashoffset={`${2 * Math.PI * 34 * (1 - pct / 100)}`}
              transform="rotate(-90 40 40)"
              style={{ transition: 'stroke-dashoffset .6s ease' }}
            />
            <defs>
              <linearGradient id={PROGRESS_RING_GRADIENT.id} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor={PROGRESS_RING_GRADIENT.startColor} />
                <stop offset="100%" stopColor={PROGRESS_RING_GRADIENT.endColor} />
              </linearGradient>
            </defs>
          </svg>
          <div className={styles.progressRingLabel}>
            <span className={styles.progressRingPct}>{pct}%</span>
          </div>
        </div>

        {isLeader && (
          <Link
            to={`/tasks/new?project=${projectId}&name=${encodeURIComponent(projectName)}`}
            className={styles.newTaskBtn}
          >
            <Plus size={15} />
            New task
          </Link>
        )}
      </div>
    </div>
  );
}
