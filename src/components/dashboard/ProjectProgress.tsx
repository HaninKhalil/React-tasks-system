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
    { bg: 'linear-gradient(135deg, #f1f5f9, #e2e8f0)', accent: '#3b82f6', text: '#1e293b' },
    { bg: 'linear-gradient(135deg, #ccfbf1, #99f6e4)', accent: '#0d9488', text: '#115e59' },
    { bg: 'linear-gradient(135deg, #ffedd5, #fed7aa)', accent: '#ea580c', text: '#9a3412' },
    { bg: 'linear-gradient(135deg, #fce7f3, #fbcfe8)', accent: '#db2777', text: '#831843' },
    { bg: 'linear-gradient(135deg, #e0e7ff, #c7d2fe)', accent: '#4f46e5', text: '#312e81' },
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