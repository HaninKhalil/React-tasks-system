import { ClipboardList } from 'lucide-react';
import styles from '../../styles/task-form/CreateTask.module.css';
import type { Project, Member } from '../../hooks/useCreateTaskData';

interface Props {
    defaultProjectName: string;
    projects: Project[];
    members: Member[];
    isCreating: boolean;
    error: string | null;
    form: {
        title: string;
        description: string;
        project_id: string;
        assigned_to: string;
        due_date: string;
    };
    setForm: React.Dispatch<React.SetStateAction<any>>;
    handleSubmit: (e: React.FormEvent) => void;
    navigate: (delta: number) => void;
}

export default function CreateTaskForm({
    defaultProjectName, projects, members, isCreating, error, form, setForm, handleSubmit, navigate
}: Props) {
    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <div className={styles.titleRow}>
                    <div className={styles.iconBox}>
                        <ClipboardList size={18} color="#fff" />
                    </div>
                    <h1 className={styles.title}>New task</h1>
                </div>
                <p className={styles.subtitle}>Create a task and assign it to a team member.</p>
                {defaultProjectName && (
                    <p className={styles.addingTo}>Adding to: {defaultProjectName}</p>
                )}
            </div>

            <form onSubmit={handleSubmit} className={styles.form}>
                <div className="form-field">
                    <label className="form-label">Project</label>
                    <select
                        className="form-input"
                        value={form.project_id}
                        onChange={e => setForm((p: any) => ({ ...p, project_id: e.target.value }))}
                        required
                    >
                        <option value="">Select a project…</option>
                        {projects.map(p => (
                            <option key={p.id} value={p.id}>{p.name}</option>
                        ))}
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
                                    : 'Select a member…'
                            }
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
                        min={new Date().toISOString().split('T')[0]}
                    />
                </div>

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
                        {isCreating ? 'Creating…' : 'Create task'}
                    </button>
                </div>
            </form>
        </div>
    );
}
