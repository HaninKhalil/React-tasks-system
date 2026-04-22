import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, CheckCircle2, Calendar, AlertTriangle } from 'lucide-react';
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
  canManage: boolean;
  projectId: string;
  dueDate: string | null;
  completedAt: string | null;
  status: string;
  isInstructor: boolean;
  isOverdueCompletion: boolean;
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
  dueDate,
  completedAt,
  status,
  isOverdueCompletion,
}: ProjectHeroProps) {
  const [displayPct, setDisplayPct] = useState(0);
  const [isComplete, setIsComplete] = useState(false);

  useEffect(() => {
    const start = displayPct;
    const diff = pct - start;
    const duration = 800;
    const steps = 20;
    let step = 0;

    const timer = setInterval(() => {
      step++;
      const next = Math.round(start + (diff * step) / steps);
      setDisplayPct(next);
      if (step >= steps) {
        setDisplayPct(pct);
        clearInterval(timer);
        if (pct === 100) {
          setIsComplete(true);
          setTimeout(() => setIsComplete(false), 600);
        }
      }
    }, duration / steps);

    return () => clearInterval(timer);
  }, [pct]);

  const isCompleted = status === 'completed';

  return (
    <div className={styles.hero}>
      {isCompleted && (
        <div className={`${styles.completedBanner} ${isOverdueCompletion ? styles.completedBannerOverdue : ''}`}>
          {isOverdueCompletion ? <AlertTriangle size={15} /> : <CheckCircle2 size={15} />}
          <div className={styles.completedBannerText}>
            <span>
              {isOverdueCompletion
                ? 'This project was marked as complete — due date has passed.'
                : 'This project has been marked as complete.'}
            </span>
            {isOverdueCompletion && dueDate && (
              <span className={styles.completedBannerMeta}>
                Overdue — due date passed on {new Date(dueDate + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
              </span>
            )}
            {!isOverdueCompletion && completedAt && (
              <span className={styles.completedBannerMeta}>
                Completed on {new Date(completedAt).toLocaleString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                  hour: 'numeric',
                  minute: '2-digit',
                })}
              </span>
            )}
          </div>
        </div>
      )}
      <div className={styles.heroLeft}>
        <h1 className={styles.pageTitle}>{projectName}</h1>
        {description && (
          <p className={styles.subtitle}>{description}</p>
        )}
        {dueDate && (
          <div className={`${styles.dueDateChip} ${isOverdueCompletion ? styles.dueDateChipOverdue : ''}`}>
            <Calendar size={12} />
            Due {new Date(dueDate + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
          </div>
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
              {displayPct}%
            </span>
            <span className={styles.heroStatLabel}>Complete</span>
          </div>
        </div>
      </div>

      <div className={styles.heroRight}>
        <div className={`${styles.progressRing} ${isComplete ? styles.progressRingComplete : ''}`}>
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
              className={styles.progressCircle}
            />
            <defs>
              <linearGradient id={PROGRESS_RING_GRADIENT.id} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor={PROGRESS_RING_GRADIENT.startColor} />
                <stop offset="100%" stopColor={PROGRESS_RING_GRADIENT.endColor} />
              </linearGradient>
            </defs>
          </svg>
          <div className={styles.progressRingLabel}>
            <span className={styles.progressRingPct}>{displayPct}%</span>
          </div>
        </div>

        {isLeader && !isCompleted && (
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
