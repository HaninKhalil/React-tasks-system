import { ClipboardList, Pencil } from 'lucide-react';
import styles from '../../styles/task-form/CreateTask.module.css';
import type { Project, Member } from '../../hooks/useCreateTaskData';
import type { TaskStatus, TaskPriority } from '../../types/task';
import { PRIORITY_CONFIG } from '../../constants/priorityConfig';

interface Props {
    isEditMode?: boolean;
    defaultProjectName: string;
    projects: Project[];
    members: Member[];
    isCreating: boolean;
    error: string | null;
    projectDueDate?: string | null;
    form: {
        title: string;
        description: string;
        project_id: string;
        assigned_to: string;
        due_date: string;
        status: TaskStatus;
        priority: TaskPriority;
    };
    setForm: React.Dispatch<React.SetStateAction<any>>;
    handleSubmit: (e: React.FormEvent) => void;
    navigate: (delta: number) => void;
}

export default function CreateTaskForm({
    isEditMode = false,
    defaultProjectName, projects, members, isCreating, error, projectDueDate, form, setForm, handleSubmit, navigate
}: Props) {
    return (
        <div className={styles.container}>
            <div className={`${styles.header} animate-fade-up`}>
                <div className={styles.titleRow}>
                    <div className={styles.iconBox}>
                        {isEditMode
                            ? <Pencil size={18} color="#fff" />
                            : <ClipboardList size={18} color="#fff" />}
                    </div>
                    <h1 className={styles.title}>{isEditMode ? 'Edit task' : 'New task'}</h1>
                </div>
                <p className={styles.subtitle}>
                    {isEditMode
                        ? 'Update the task details below.'
                        : 'Create a task and assign it to a team member.'}
                </p>
                {defaultProjectName && (
                    <p className={styles.addingTo}>
                        {isEditMode ? 'Project: ' : 'Adding to: '}{defaultProjectName}
                    </p>
                )}
            </div>

            <form onSubmit={handleSubmit} className={`${styles.form} animate-fade-up delay-1`}>
                <div className="form-field">
                    <label className="form-label">Project</label>
                    <select
                        className="form-input"
                        value={form.project_id}
                        onChange={e => setForm((p: any) => ({ ...p, project_id: e.target.value }))}
                        required
                        disabled={isEditMode}
                    >
                        <option value="">Select a project…</option>
                        {projects.map(p => (
                            <option key={p.id} value={p.id}>{p.name}</option>
                        ))}
                        {}
                        {isEditMode && form.project_id && !projects.find(p => p.id === form.project_id) && (
                            <option value={form.project_id}>{defaultProjectName || 'Current project'}</option>
                        )}
                    </select>
                </div>

                <div className="form-field">
                    <label className="form-label">Task title</label>
                    <input
                        className="form-input"
                        type="text"
                        value={form.title}
                        onChange={e => setForm((p: any) => ({ ...p, title: e.target.value }))}
                        placeholder="e.g. Build login page"
                        required
                    />
                </div>

                <div className="form-field">
                    <label className="form-label">
                        Description{' '}
                        <span className={styles.optionalLabel}>(optional)</span>
                    </label>
                    <textarea
                        className={`form-input ${styles.textarea}`}
                        value={form.description}
                        onChange={e => setForm((p: any) => ({ ...p, description: e.target.value }))}
                        placeholder="What needs to be done?"
                        rows={3}
                    />
                </div>

                <div className="form-field">
                    <label className="form-label">
                        Assign to{' '}
                        <span className={styles.optionalLabel}>(optional)</span>
                    </label>
                    <select
                        className="form-input"
                        value={form.assigned_to}
                        onChange={e => setForm((p: any) => ({ ...p, assigned_to: e.target.value }))}
                        disabled={!form.project_id || members.length === 0}
                    >
                        <option value="">
                            {!form.project_id
                                ? 'Select a project first…'
                                : members.length === 0
                                    ? 'No members in this team'
                                    : 'Select a member…'}
                        </option>
                        {members.map(m => (
                            <option key={m.id} value={m.id}>
                                {m.full_name ?? m.email}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="form-field">
                    <label className="form-label">
                        Due date{' '}
                        <span className={styles.optionalLabel}>(optional)</span>
                    </label>
                    <input
                        className="form-input"
                        type="date"
                        value={form.due_date}
                        onChange={e => setForm((p: any) => ({ ...p, due_date: e.target.value }))}
                        min={isEditMode ? undefined : new Date().toISOString().split('T')[0]}
                        max={projectDueDate || undefined}
                    />
                    {projectDueDate && (
                        <span style={{ fontSize: 11, color: 'var(--color-text-secondary)', marginTop: 4, display: 'block' }}>
                            Must be on or before project due date ({projectDueDate})
                        </span>
                    )}
                </div>

                <div className="form-field">
                    <label className="form-label">Priority</label>
                    <select
                        className="form-input"
                        value={form.priority}
                        onChange={e => setForm((p: any) => ({ ...p, priority: e.target.value as TaskPriority }))}
                    >
                        {(Object.entries(PRIORITY_CONFIG) as [TaskPriority, typeof PRIORITY_CONFIG[TaskPriority]][]).map(([value, cfg]) => (
                            <option key={value} value={value}>{cfg.label}</option>
                        ))}
                    </select>
                </div>

                {isEditMode && (
                    <div className="form-field">
                        <label className="form-label">Status</label>
                        <select
                            className="form-input"
                            value={form.status}
                            onChange={e => setForm((p: any) => ({ ...p, status: e.target.value as TaskStatus }))}
                        >
                            <option value="todo">Todo</option>
                            <option value="in_progress">In progress</option>
                            <option value="done">Done</option>
                        </select>
                    </div>
                )}

                {error && <p className="form-error">{error}</p>}

                <div className={styles.buttonRow}>
                    <button
                        type="button"
                        className={`btn ${styles.btnCancel}`}
                        onClick={() => navigate(-1)}
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        className={`btn btn-primary ${styles.btnSubmit}`}
                        disabled={isCreating || !form.title.trim() || !form.project_id}
                        style={{ opacity: isCreating ? 0.7 : 1 }}
                    >
                        {isCreating
                            ? (isEditMode ? 'Saving…' : 'Creating…')
                            : (isEditMode ? 'Save changes' : 'Create task')}
                    </button>
                </div>
            </form>
        </div>
    );
}