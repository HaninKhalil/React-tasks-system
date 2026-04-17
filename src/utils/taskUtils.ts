import type { Task } from '../types/task';

export function isOverdue(task: Task): boolean {
    if (!task.due_date || task.status === 'done') return false;
    return new Date(task.due_date) < new Date();
}

/** Lightweight version for when you only have raw field values (e.g. Board / KanbanCard). */
export function isDueDateOverdue(dueDate: string | null, status: string): boolean {
    if (!dueDate || status === 'done') return false;
    return new Date(dueDate) < new Date();
}

export function getTasksDueThisWeek(tasks: Task[]): Task[] {
    const now = new Date();
    const weekEnd = new Date();
    weekEnd.setDate(now.getDate() + 7);
    return tasks.filter(t => {
        if (!t.due_date || t.status === 'done') return false;
        const d = new Date(t.due_date);
        return d >= now && d <= weekEnd;
    });
}

export function getInitials(name: string | null): string {
    if (!name) return '?';
    return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
}