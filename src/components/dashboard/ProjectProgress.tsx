import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import styles from '../../styles/ProjectProgress.module.css';

interface ProjectWithTasks {
    id: string;
    name: string;
    tasks: { id: string; status: string }[];
}

interface Props {
    projects: ProjectWithTasks[];
}

function getInitials(name: string): string {
    return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
}

const COLOR_PALETTES = [
    { bg: 'linear-gradient(135deg, rgba(108,84,232,0.12), rgba(79,106,245,0.08))', accent: '#6C54E8', text: 'var(--color-text-primary)' },
    { bg: 'linear-gradient(135deg, rgba(62,207,171,0.12), rgba(27,158,130,0.08))', accent: '#1B9E82', text: 'var(--color-text-primary)' },
    { bg: 'linear-gradient(135deg, rgba(249,115,22,0.12), rgba(234,88,12,0.08))', accent: '#F97316', text: 'var(--color-text-primary)' },
    { bg: 'linear-gradient(135deg, rgba(79,106,245,0.12), rgba(45,75,224,0.08))', accent: '#4F6AF5', text: 'var(--color-text-primary)' },
    { bg: 'linear-gradient(135deg, rgba(155,109,227,0.12), rgba(108,84,232,0.08))', accent: '#9B6DE3', text: 'var(--color-text-primary)' },
];

export default function ProjectProgress({ projects }: Props) {
    const navigate = useNavigate();

    if (projects.length === 0) {
        return (
            <div className={styles.empty}>
                <p>No projects yet.</p>
            </div>
        );
    }

    return (
        <div className={styles.list}>
            {projects.map((project, index) => {
                const total = project.tasks.length;
                const done = project.tasks.filter(t => t.status === 'done').length;
                const pct = total > 0 ? Math.round((done / total) * 100) : 0;
                const initials = getInitials(project.name);

                const palette = COLOR_PALETTES[index % COLOR_PALETTES.length];

                // SVG Circular Graph calculations
                const radius = 22;
                const circumference = 2 * Math.PI * radius;
                const strokeDashoffset = circumference - (pct / 100) * circumference;

                return (
                    <div
                        key={project.id}
                        className={styles.card}
                        style={{ background: palette.bg }}
                        onClick={() => navigate(`/projects/${project.id}`)}
                    >
                        <div className={styles.cardContent}>
                            <div className={styles.infoCol}>
                                <div className={styles.nameRow}>
                                    <div className={styles.projectIcon} style={{ background: palette.accent }}>{initials}</div>
                                    <span className={styles.name} style={{ color: palette.text }}>{project.name}</span>
                                </div>
                                <div className={styles.meta} style={{ marginTop: '12px' }}>
                                    <span className={styles.metaText} style={{ color: palette.text, opacity: 0.8 }}>
                                        {done} / {total} tasks completed
                                    </span>
                                </div>
                            </div>

                            <div className={styles.graphCol}>
                                <div className={styles.graphWrap}>
                                    <svg width="60" height="60" viewBox="0 0 60 60">
                                        <circle cx="30" cy="30" r={radius} fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="6" />
                                        <circle
                                            cx="30" cy="30" r={radius} fill="none"
                                            stroke={palette.accent} strokeWidth="6"
                                            strokeDasharray={circumference}
                                            strokeDashoffset={strokeDashoffset}
                                            style={{ transition: 'stroke-dashoffset 0.8s ease' }}
                                            strokeLinecap="round"
                                            transform="rotate(-90 30 30)"
                                        />
                                    </svg>
                                    <div className={styles.graphCenter}>
                                        <span className={styles.graphPct} style={{ color: palette.text }}>{pct}%</span>
                                    </div>
                                </div>
                                <ArrowRight size={18} color={palette.text} style={{ opacity: 0.6, marginLeft: '8px' }} />
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}