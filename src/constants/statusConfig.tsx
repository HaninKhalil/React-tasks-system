import { CheckCircle, Clock, Circle } from 'lucide-react';
import type { TaskStatus } from '../types/task';

/**
 * Visual configuration for each task status.
 * Used for kanban columns, cards, pills, and status toggles.
 */
export const STATUS_CONFIG: Record<TaskStatus, {
    label: string;
    bg: string;          // Card background
    border: string;      // Border and some dots
    dot: string;         // Primary theme color for the status
    hoverBorder: string; // Hover border color
    color: string;       // Primary text/icon color for labels
    pillBg: string;      // Background for status pills
    pillBorder: string;  // Border for status pills
    dotBg: string;       // Background for timeline dots (specifically for TaskList)
    icon: React.ReactNode;
}> = {
    todo: {
        label: 'To Do',
        bg: '#F5F3FF',
        border: '#6da2e3',
        dot: '#3e5cb6',
        hoverBorder: '#3e62b6',
        color: '#3e52b6',
        pillBg: 'rgba(108,62,182,0.1)',
        pillBorder: 'rgba(62, 154, 182, 0.25)',
        dotBg: '#fff',
        icon: <Circle size={15} />,
    },
    in_progress: {
        label: 'In Progress',
        bg: '#FFFBEB',
        border: '#F59E0B',
        dot: '#D97706',
        hoverBorder: '#D97706',
        color: '#92400E',
        pillBg: 'rgba(245,158,11,0.1)',
        pillBorder: 'rgba(245,158,11,0.35)',
        dotBg: '#F59E0B',
        icon: <Clock size={15} />,
    },
    done: {
        label: 'Done',
        bg: '#F0FDF9',
        border: '#3ED598',
        dot: '#1a7a52',
        hoverBorder: '#1a7a52',
        color: '#1a7a52',
        pillBg: 'rgba(62,213,152,0.12)',
        pillBorder: 'rgba(62,213,152,0.35)',
        dotBg: '#3ED598',
        icon: <CheckCircle size={15} />,
    },
};
