// Remove this line completely:
// import type { TaskStatus } from '../types/task';

/**
 * Status configuration for tasks in Project Detail view
 * Defines visual styling and labels for each task status
 */
export const PROJECT_DETAIL_STATUS_CONFIG = {
  todo: {
    label: 'Todo',
    color: '#4F6AF5',
    bg: 'rgba(79,106,245,.08)',
    border: 'rgba(79,106,245,.2)',
  },
  in_progress: {
    label: 'In progress',
    color: '#92400E',
    bg: 'rgba(245,158,11,.1)',
    border: 'rgba(245,158,11,.3)',
  },
  done: {
    label: 'Done',
    color: '#1a7a52',
    bg: 'rgba(62,213,152,.1)',
    border: 'rgba(62,213,152,.3)',
  },
} as const;

/**
 * Gradient colors for progress ring
 */
export const PROGRESS_RING_GRADIENT = {
  id: 'projectDetailProgressGradient',
  startColor: '#6C54E8',
  endColor: '#4F6AF5',
} as const;