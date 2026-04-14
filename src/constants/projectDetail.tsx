import { Circle, CheckCircle, Clock } from 'lucide-react';
import type { TaskStatus } from '../types/task';


export const PROJECT_DETAIL_STATUS_CONFIG: Record<TaskStatus, {
  label: string;
  color: string;
  bg: string;
  border: string;
  icon: React.ReactNode;
}> = {
  todo: {
    label: 'Todo',
    color: '#4F6AF5',
    bg: 'rgba(79,106,245,.08)',
    border: 'rgba(79,106,245,.2)',
    icon: <Circle size={ 13} />,
  },
in_progress: {
  label: 'In progress',
    color: '#92400E',
      bg: 'rgba(245,158,11,.1)',
        border: 'rgba(245,158,11,.3)',
          icon: <Clock size={ 13 } />,
},
done: {
  label: 'Done',
    color: '#1a7a52',
      bg: 'rgba(62,213,152,.1)',
        border: 'rgba(62,213,152,.3)',
          icon: <CheckCircle size={ 13 } />,
},
};


export const PROGRESS_RING_GRADIENT = {
  id: 'projectDetailProgressGradient',
  startColor: '#6C54E8',
  endColor: '#4F6AF5',
} as const;
