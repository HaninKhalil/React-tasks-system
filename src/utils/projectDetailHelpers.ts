
export function getInitials(name: string): string {
  if (!name || name.trim() === '') return '?';
  return name
    .split(' ')
    .map((word) => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export function calculateCompletionPercentage(done: number, total: number): number {
  if (total === 0) return 0;
  return Math.round((done / total) * 100);
}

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


export function formatTaskDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}