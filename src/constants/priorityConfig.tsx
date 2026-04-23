import type { TaskPriority } from '../types/task';

export const PRIORITY_CONFIG: Record<TaskPriority, {
  label: string;
  color: string;
  bg: string;
  border: string;
}> = {
  low: {
    label: 'Low',
    color: '#6B7280',
    bg: '#F3F4F6',
    border: '#E5E7EB',
  },
  medium: {
    label: 'Medium',
    color: '#2563EB',
    bg: '#EFF6FF',
    border: '#BFDBFE',
  },
  high: {
    label: 'High',
    color: '#D97706',
    bg: '#FFFBEB',
    border: '#FDE68A',
  },
  urgent: {
    label: 'Urgent',
    color: '#DC2626',
    bg: '#FEF2F2',
    border: '#FECACA',
  },
};
