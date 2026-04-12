import { useCreateTaskData } from '../hooks/useCreateTaskData';
import CreateTaskForm from '../components/task/CreateTaskForm';
import styles from '../styles/task-form/CreateTask.module.css';


export default function CreateTask() {
    const {
        defaultProjectName, projects, members, isLoading, isCreating,
        error, form, setForm, handleSubmit, navigate, isLeaderOfAny
    } = useCreateTaskData();

    if (isLoading) {
        return <div className={styles.loading}>Loading…</div>;
    }

    if (!isLeaderOfAny) {
        return (
            <div className={styles.errorContainer}>
                <p className="form-error">Only team leaders can create tasks.</p>
            </div>
        );
    }

    return (
        <CreateTaskForm 
            defaultProjectName={defaultProjectName}
            projects={projects}
            members={members}
            isCreating={isCreating}
            error={error}
            form={form}
            setForm={setForm}
            handleSubmit={handleSubmit}
            navigate={navigate}
        />
    );
}