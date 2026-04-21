import { User } from 'lucide-react';
import styles from '../styles/AdminRequests.module.css';
import { useAdminRequests } from '../hooks/useAdminRequests';
import RequestStatsRow from '../components/admin-requests/RequestStatsRow';
import RequestFilterBar from '../components/admin-requests/RequestFilterBar';
import RequestCard from '../components/admin-requests/RequestCard';

export default function AdminRequests() {
    const {
        loading, error, toast, filter, setFilter, filtered,
        listRef, pendingCount, approvedCount, rejectedCount,
        processingId, handleApprove, handleReject,
    } = useAdminRequests();

    if (loading) return (
        <div className={styles.loadingWrap}>
            <div className={styles.spinner} />
        </div>
    );

    if (error) return <div className={styles.error}>{error}</div>;

    return (
        <div className={styles.page}>

            {toast && <div className={styles.toast}>{toast}</div>}

            <div className={`${styles.ph} animate-fade-up`}>
                <div>
                    <h1>Account requests</h1>
                    <p className={styles.phSub}>Review and approve student/instructor access requests</p>
                </div>
            </div>

            <RequestStatsRow
                pendingCount={pendingCount}
                approvedCount={approvedCount}
                rejectedCount={rejectedCount}
            />

            <RequestFilterBar
                filter={filter}
                setFilter={setFilter}
                pendingCount={pendingCount}
            />

            {filtered.length === 0 && (
                <div className={styles.empty}>
                    <User size={32} color="var(--color-text-secondary)" />
                    <p>No {filter === 'all' ? '' : filter} requests.</p>
                </div>
            )}

            <div ref={listRef} className={styles.list}>
                {filtered.map(req => (
                    <RequestCard
                        key={req.id}
                        req={req}
                        processingId={processingId}
                        onApprove={handleApprove}
                        onReject={handleReject}
                    />
                ))}
            </div>

        </div>
    );
}
