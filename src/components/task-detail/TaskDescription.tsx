import styles from '../../styles/task-detail/TaskMeta.module.css';

interface TaskDescriptionProps {
  description: string;
}

export default function TaskDescription({ description }: TaskDescriptionProps) {
  return (
    <div className={styles.descriptionBox}>
      <p className={styles.descriptionText}>{description}</p>
    </div>
  );
}