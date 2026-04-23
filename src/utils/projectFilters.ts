export function isRunningProject(project: { status?: string | null; due_date?: string | null }) {
    if (!project) return false;
    if (project.status === 'completed') return false;
    if (!project.due_date) return true;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const due = new Date(project.due_date);
    due.setHours(0, 0, 0, 0);

    return due >= today;
}
