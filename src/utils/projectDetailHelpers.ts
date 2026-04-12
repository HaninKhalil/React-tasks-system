/**
 * Utility functions for Project Detail page
 */

/**
 * Gets initials from a person's name
 * @param name - Full name of the person
 * @returns Uppercase initials (max 2 characters)
 * @example getInitials("John Doe") => "JD"
 * @example getInitials("Alice") => "A"
 */
export function getInitials(name: string): string {
  if (!name || name.trim() === '') return '?';
  return name
    .split(' ')
    .map((word) => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

/**
 * Calculates project completion percentage
 * @param done - Number of completed tasks
 * @param total - Total number of tasks
 * @returns Percentage (0-100)
 */
export function calculateCompletionPercentage(done: number, total: number): number {
  if (total === 0) return 0;
  return Math.round((done / total) * 100);
}

/**
 * Checks if a task is overdue
 * @param dueDate - Task due date (ISO string or null)
 * @returns true if the task is overdue
 */
export function isTaskOverdue(dueDate: string | null): boolean {
  if (!dueDate) return false;
  return new Date(dueDate) < new Date();
}

/**
 * Groups tasks by month and year
 * @param tasks - Array of tasks with due dates
 * @returns Grouped tasks by month label
 */
export function groupTasksByMonth<T extends { due_date: string | null }>(
  tasks: T[]
): Array<{ label: string; tasks: T[] }> {
  const groups = new Map<string, T[]>();

  tasks.forEach((task) => {
    const label = task.due_date
      ? new Date(task.due_date).toLocaleDateString('en-US', {
          month: 'long',
          year: 'numeric',
        })
      : 'No due date';

    if (!groups.has(label)) {
      groups.set(label, []);
    }
    groups.get(label)!.push(task);
  });

  return Array.from(groups.entries()).map(([label, tasks]) => ({
    label,
    tasks,
  }));
}

/**
 * Formats a date for display in task cards
 * @param dateString - ISO date string
 * @returns Formatted date string (e.g., "Mar 15")
 */
export function formatTaskDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}