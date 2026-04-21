import { CheckCircle, XCircle } from 'lucide-react';
import styles from '../../styles/AdminRequests.module.css';
import { type AccountRequest } from '../../hooks/useAdminRequests';

function getInitials(name: string) {
    return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
}

interface Props {
    req: AccountRequest;
    processingId: string | null;
    onApprove: (id: string) => void;
    onReject: (id: string) => void;
}

export default function RequestCard({ req, processingId, onApprove, onReject }: Props) {
    return (
        <div className={`${styles.reqCard} ${styles[`status_${req.status}`]}`}>
            <div className={styles.reqLeft}>
                <div className={styles.reqAvatar}>
                    {getInitials(req.full_name)}
                </div>
                <div className={styles.reqInfo}>
                    <div className={styles.reqName}>{req.full_name}</div>
                    <div className={styles.reqEmail}>{req.email}</div>
                    {req.message && (
                        <div className={styles.reqMessage}>"{req.message}"</div>
                    )}
                    <div className={styles.reqMeta}>
                        <span className={styles.reqRole}>{req.role}</span>
                        <span className={styles.reqDate}>
                            {new Date(req.created_at).toLocaleDateString('en-US', {
                                month: 'short', day: 'numeric', year: 'numeric',
                            })}
                        </span>
                    </div>
                </div>
            </div>

            <div className={styles.reqRight}>
                {req.status === 'pending' ? (
                    <div className={styles.reqActions}>
                        <button
                            className={styles.btnApprove}
                            disabled={processingId === req.id}
                            onClick={() => onApprove(req.id)}
                        >
                            <CheckCircle size={14} />
                            {processingId === req.id ? '…' : 'Approve'}
                        </button>
                        <button
                            className={styles.btnReject}
                            disabled={processingId === req.id}
                            onClick={() => onReject(req.id)}
                        >
                            <XCircle size={14} />
                            Reject
                        </button>
                    </div>
                ) : (
                    <span className={`${styles.statusBadge} ${styles[`badge_${req.status}`]}`}>
                        {req.status === 'approved'
                            ? <CheckCircle size={12} />
                            : <XCircle size={12} />
                        }
                        {req.status.charAt(0).toUpperCase() + req.status.slice(1)}
                    </span>
                )}
            </div>
        </div>
    );
}
