import { useCreateTaskData } from '../hooks/useCreateTaskData';
import CreateTaskForm from '../components/task/CreateTaskForm';
import styles from '../styles/task-form/CreateTask.module.css';
import PageLoader from '../components/common/PageLoader';

interface CreateTaskProps {
    editTaskId?: string;
}

export default function CreateTask({ editTaskId }: CreateTaskProps) {
    const {
        isEditMode, defaultProjectName, projects, members, isLoading, isCreating,
        error, permissionDenied, form, setForm, handleSubmit, navigate, isLeaderOfAny,
        projectDueDate,
    } = useCreateTaskData(editTaskId);

    if (isLoading) return <PageLoader message="Setting up task form..." />;

    if (permissionDenied) {
        return (
            <div className={styles.errorContainer}>
                <p className="form-error">You don't have permission to edit this task.</p>
            </div>
        );
    }

    if (!isEditMode && !isLeaderOfAny) {
        return (
            <div className={styles.errorContainer}>
                <p className="form-error">Only team leaders can create tasks.</p>
            </div>
        );
    }

    return (
        <CreateTaskForm
            isEditMode={isEditMode}
            defaultProjectName={defaultProjectName}
            projects={projects}
            members={members}
            isCreating={isCreating}
            error={error}
            projectDueDate={projectDueDate}
            form={form}
            setForm={setForm}
            handleSubmit={handleSubmit}
            navigate={navigate}
        />
    );
}