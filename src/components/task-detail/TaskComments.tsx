import { Send } from 'lucide-react';
import styles from '../../styles/task-detail/TaskComments.module.css';
import { COMMENT_SHORTCUTS, EMPTY_STATES } from '../../constants/taskDetail';
import type { AppUser } from '../../types/auth';
import type { CommentView } from '../../hooks/useTaskDetailData';

interface Props {
    comments: CommentView[];
    user: AppUser | null;
    commentInput: string;
    setCommentInput: (val: string) => void;
    commentError: string | null;
    commentSubmitting: boolean;
    canAddComment: boolean;
    readOnlyReason: string;
    handleAddComment: (e: React.FormEvent) => void;
}

export default function TaskComments({
    comments, user, commentInput, setCommentInput, commentError, commentSubmitting, canAddComment, readOnlyReason, handleAddComment
}: Props) {
    return (
        <div className={styles.commentsSection}>
            <h2 className={styles.sectionTitle}>Comments</h2>

            <div className={styles.commentsWrap}>
                {comments.length === 0 && (
                    <p className={styles.emptyComments}>{EMPTY_STATES.NO_COMMENTS}</p>
                )}
                {comments.map(c => {
                    const isOwn = c.user_id === user?.id;
                    return (
                        <div key={c.id} className={`${styles.commentCard} ${isOwn ? styles.commentCardOwn : ''}`}>
                            <div className={styles.commentHeader}>
                               <div className={styles.commentAvatar} style={{ background: isOwn ? 'linear-gradient(135deg,#6C54E8,#4F6AF5)' : 'rgba(79,106,245,.12)' }}>
                                    <span style={{ color: isOwn ? '#fff' : '#4F6AF5' }}>
                                        {c.authorName.charAt(0).toUpperCase()}
                                    </span>
                                </div>
                                <div className={styles.commentMeta}>
                                    <span className={styles.commentAuthor}>{c.authorName}</span>
                                    <span className={styles.commentTime}>
                                        {new Date(c.created_at).toLocaleDateString('en-US', {
                                            month: 'short', day: 'numeric',
                                            hour: '2-digit', minute: '2-digit',
                                        })}
                                    </span>
                                </div>
                            </div>
                            <p className={styles.commentText}>{c.content}</p>
                        </div>
                    );
                })}
            </div>

            {canAddComment ? (
                <form onSubmit={handleAddComment} className={styles.commentForm}>
                    <textarea
                        value={commentInput}
                        onChange={e => setCommentInput(e.target.value)}
                        rows={3}
                        className={styles.commentTextarea}
                        placeholder={COMMENT_SHORTCUTS.PLACEHOLDER}
                        onKeyDown={e => {
                            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                                e.preventDefault();
                                handleAddComment(e as any);
                            }
                        }}
                    />
                    {commentError && <p className="form-error">{commentError}</p>}
                    <div className={styles.commentFormFooter}>
                        <span className={styles.commentHint}>{COMMENT_SHORTCUTS.SUBMIT_HINT}</span>
                        <button
                            type="submit"
                            disabled={commentSubmitting || !commentInput.trim()}
                            className={styles.commentSubmitBtn}
                        >
                            <Send size={13} />
                            {commentSubmitting ? 'Sending…' : 'Comment'}
                        </button>
                    </div>
                </form>
            ) : (
                <p className="form-error" style={{ margin: '12px 0 0' }}>{readOnlyReason}</p>
            )}
        </div>
    );
}
