/**
 * Utility functions for Task Detail page
 */

/**
 * Formats a date and time for comment display
 * @param dateString - ISO date string
 * @returns Formatted date and time (e.g., "Apr 3, 06:43 PM")
 */
export function formatCommentDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Gets the first character of a name for avatar display
 * @param name - User's name
 * @returns First character in uppercase
 */
export function getAvatarInitial(name: string): string {
  if (!name || name.trim() === '') return '?';
  return name.charAt(0).toUpperCase();
}

/**
 * Checks if a keyboard event is a submit shortcut (Cmd+Enter or Ctrl+Enter)
 * @param event - Keyboard event
 * @returns true if the event is a submit shortcut
 */
export function isSubmitShortcut(event: React.KeyboardEvent): boolean {
  return event.key === 'Enter' && (event.metaKey || event.ctrlKey);
}

/**
 * Generates avatar gradient for own comments
 */
export const OWN_COMMENT_GRADIENT = 'linear-gradient(135deg,#E56ACF,#6C3EB6)';

/**
 * Generates avatar background for other users' comments
 */
export const OTHER_COMMENT_BG = 'rgba(108,62,182,.12)';

/**
 * Avatar text colors
 */
export const AVATAR_COLORS = {
  own: '#fff',
  other: '#6C3EB6',
} as const;