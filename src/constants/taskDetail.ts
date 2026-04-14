export const TOAST_DURATION = 4000;


export const COMMENT_SHORTCUTS = {
  SUBMIT_HINT: 'Ctrl+Enter to submit',
  SUBMIT_MAC_HINT: 'Cmd+Enter to submit',
  PLACEHOLDER: 'Write a comment… (Cmd+Enter to submit)',
} as const;

export const EMPTY_STATES = {
  NO_COMMENTS: 'No comments yet.',
  NO_ACTIVITY: 'No recent activity.',
  LOADING_ACTIVITY: 'Loading activity...',
} as const;

export function getDueDateCountdown(dueDate: string | null): {
  text: string;
  isOverdue: boolean;
  isDueToday: boolean;
  isDueSoon: boolean; // within 3 days
} {
  if (!dueDate) {
    return { text: '', isOverdue: false, isDueToday: false, isDueSoon: false };
  }

  const now = new Date();
  now.setHours(0, 0, 0, 0);
  
  const due = new Date(dueDate);
  due.setHours(0, 0, 0, 0);

  const diffTime = due.getTime() - now.getTime();
  const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    const overdueDays = Math.abs(diffDays);
    return {
      text: overdueDays === 1 ? 'Overdue by 1 day' : `Overdue by ${overdueDays} days`,
      isOverdue: true,
      isDueToday: false,
      isDueSoon: false,
    };
  }

  if (diffDays === 0) {
    return {
      text: 'Due today',
      isOverdue: false,
      isDueToday: true,
      isDueSoon: true,
    };
  }

  if (diffDays === 1) {
    return {
      text: 'Due tomorrow',
      isOverdue: false,
      isDueToday: false,
      isDueSoon: true,
    };
  }

  if (diffDays <= 3) {
    return {
      text: `${diffDays} days left`,
      isOverdue: false,
      isDueToday: false,
      isDueSoon: true,
    };
  }

  return {
    text: `${diffDays} days left`,
    isOverdue: false,
    isDueToday: false,
    isDueSoon: false,
  };
}