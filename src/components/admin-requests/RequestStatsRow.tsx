import { CheckCircle, XCircle, Clock } from 'lucide-react';
import styles from '../../styles/AdminRequests.module.css';

interface Props {
    pendingCount: number;
    approvedCount: number;
    rejectedCount: number;
}

export default function RequestStatsRow({ pendingCount, approvedCount, rejectedCount }: Props) {
    return (
        <div className={styles.statsRow}>
            <div className={`${styles.statCard} animate-pop-in delay-1`}>
                <Clock size={18} color="#F59E0B" />
                <div>
                    <div className={styles.statVal}>{pendingCount}</div>
                    <div className={styles.statLabel}>Pending</div>
                </div>
            </div>
            <div className={`${styles.statCard} animate-pop-in delay-2`}>
                <CheckCircle size={18} color="#0D7A5F" />
                <div>
                    <div className={styles.statVal}>{approvedCount}</div>
                    <div className={styles.statLabel}>Approved</div>
                </div>
            </div>
            <div className={`${styles.statCard} animate-pop-in delay-3`}>
                <XCircle size={18} color="#C53030" />
                <div>
                    <div className={styles.statVal}>{rejectedCount}</div>
                    <div className={styles.statLabel}>Rejected</div>
                </div>
            </div>
        </div>
    );
}
