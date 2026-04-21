import { useEffect, useState } from 'react';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { supabase } from '../lib/supabaseClient';
import { approveAccountRequest, rejectAccountRequest } from '../services/accountRequestService';
import { CheckCircle, XCircle, Clock, User } from 'lucide-react';
import styles from '../styles/AdminRequests.module.css';

interface AccountRequest {
    id: string;
    full_name: string;
    email: string;
    role: string;
    message: string | null;
    created_at: string;
    status: string;
}

function getInitials(name: string) {
    return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
}

export default function AdminRequests() {
    const [requests, setRequests] = useState<AccountRequest[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [processingId, setProcessingId] = useState<string | null>(null);
    const [toast, setToast] = useState('');
    const [filter, setFilter] = useState<'pending' | 'approved' | 'rejected' | 'all'>('pending');

    useEffect(() => { loadRequests(); }, []);

    async function loadRequests() {
        setLoading(true);
        const { data, error } = await supabase
            .from('account_requests')
            .select('id, full_name, email, role, message, created_at, status')
            .order('created_at', { ascending: false });

        if (error) setError('Failed to load requests.');
        setRequests((data as AccountRequest[]) ?? []);
        setLoading(false);
    }

    function showToast(msg: string) {
        setToast(msg);
        setTimeout(() => setToast(''), 3000);
    }

    async function handleApprove(id: string) {
        setProcessingId(id);
        const { error } = await approveAccountRequest(id);
        if (!error) {
            setRequests(prev => prev.map(r =>
                r.id === id ? { ...r, status: 'approved' } : r
            ));
            showToast('Request approved — account created.');
        } else {
            showToast('Failed to approve request.');
        }
        setProcessingId(null);
    }

    async function handleReject(id: string) {
        setProcessingId(id);
        const { error } = await rejectAccountRequest(id);
        if (!error) {
            setRequests(prev => prev.map(r =>
                r.id === id ? { ...r, status: 'rejected' } : r
            ));
            showToast('Request rejected.');
        } else {
            showToast('Failed to reject request.');
        }
        setProcessingId(null);
    }

    const filtered = requests.filter(r =>
        filter === 'all' ? true : r.status === filter
    );

    const listRef = useScrollReveal();
    const pendingCount = requests.filter(r => r.status === 'pending').length;
    const approvedCount = requests.filter(r => r.status === 'approved').length;
    const rejectedCount = requests.filter(r => r.status === 'rejected').length;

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

            <div className={`${styles.filterBar} animate-fade-up delay-2`}>
                {(['pending', 'approved', 'rejected', 'all'] as const).map(f => (
                    <button
                        key={f}
                        className={`${styles.filterBtn} ${filter === f ? styles.filterBtnActive : ''}`}
                        onClick={() => setFilter(f)}
                    >
                        {f.charAt(0).toUpperCase() + f.slice(1)}
                        {f === 'pending' && pendingCount > 0 && (
                            <span className={styles.pendingDot}>{pendingCount}</span>
                        )}
                    </button>
                ))}
            </div>

            {filtered.length === 0 && (
                <div className={styles.empty}>
                    <User size={32} color="var(--color-text-secondary)" />
                    <p>No {filter === 'all' ? '' : filter} requests.</p>
                </div>
            )}

            <div ref={listRef} className={styles.list}>
                {filtered.map(req => (
                    <div key={req.id} className={`${styles.reqCard} ${styles[`status_${req.status}`]}`}>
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
                                        onClick={() => handleApprove(req.id)}
                                    >
                                        <CheckCircle size={14} />
                                        {processingId === req.id ? '…' : 'Approve'}
                                    </button>
                                    <button
                                        className={styles.btnReject}
                                        disabled={processingId === req.id}
                                        onClick={() => handleReject(req.id)}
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
                ))}
            </div>

        </div>
    );
}