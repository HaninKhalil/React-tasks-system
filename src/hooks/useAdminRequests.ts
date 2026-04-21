import { useEffect, useState } from 'react';
import { useScrollReveal } from './useScrollReveal';
import { supabase } from '../lib/supabaseClient';
import { approveAccountRequest, rejectAccountRequest } from '../services/accountRequestService';

export interface AccountRequest {
    id: string;
    full_name: string;
    email: string;
    role: string;
    message: string | null;
    created_at: string;
    status: string;
}

export function useAdminRequests() {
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

    return {
        loading,
        error,
        processingId,
        toast,
        filter,
        setFilter,
        filtered,
        listRef,
        pendingCount,
        approvedCount,
        rejectedCount,
        handleApprove,
        handleReject,
    };
}
