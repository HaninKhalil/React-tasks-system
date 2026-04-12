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
}

export default function ProjectTrackerCard({ project }: Props) {
  const progress = project.totalTasks === 0
    ? 0
    : Math.round((project.completedTasks / project.totalTasks) * 100);

  return (
    <div className={styles.projectCard}>
      <div className={styles.projectHeader}>
        <h3 className={styles.projectName}>{project.name}</h3>
        <span className={styles.projectMeta}>{project.teamName}</span>
      </div>
      <p className={styles.projectDescription}>
        {project.description ?? 'No description yet.'}
      </p>
      <div className={styles.projectProgressRow}>
        <div className={styles.projectProgressBar}>
          <div
            className={styles.projectProgressFill}
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className={styles.progressText}>{progress}% done</div>
      </div>
      <div className={styles.statusGrid}>
        <span>Todo: {project.todoTasks}</span>
        <span>In progress: {project.inProgressTasks}</span>
        <span>Done: {project.completedTasks}</span>
      </div>
      <div className={styles.teamMembers}>
        Team members ({project.teamMembers.length})
      </div>
      <div className={styles.memberList}>
        {project.teamMembers.map(member => (
          <div key={member.id} className={styles.memberChip}>
            {member.full_name ?? member.email}
          </div>
        ))}
      </div>
    </div>
  );
}
