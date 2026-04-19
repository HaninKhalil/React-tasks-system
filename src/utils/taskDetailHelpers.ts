
export function formatCommentDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}


export function getAvatarInitial(name: string): string {
  if (!name || name.trim() === '') return '?';
  return name.charAt(0).toUpperCase();
}


export function isSubmitShortcut(event: React.KeyboardEvent): boolean {
  return event.key === 'Enter' && (event.metaKey || event.ctrlKey);
}

export const OWN_COMMENT_GRADIENT = 'linear-gradient(135deg,#6C54E8,#4F6AF5)';

export const OTHER_COMMENT_BG = 'rgba(79,106,245,.12)';

export const AVATAR_COLORS = {
  own: '#fff',
  other: '#4F6AF5',
} as const;