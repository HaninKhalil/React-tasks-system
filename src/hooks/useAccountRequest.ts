import { useState } from 'react';
import type { AccountRequestFormValues } from '../types/accountRequest';
import { supabase } from '../lib/supabaseClient';

export function useAccountRequest() {
    const [loading, setLoading] = useState(false);
    const [error,   setError]   = useState<string | null>(null);
    const [success, setSuccess] = useState(false);

    async function submitRequest(values: AccountRequestFormValues) {
        setLoading(true);
        setError(null);

        const { data: eligibility, error: rpcError } = await supabase
            .rpc('check_request_eligibility', { p_email: values.email });

        if (rpcError) {
            setError('Failed to validate request. Please try again.');
            setLoading(false);
            return;
        }

        if (eligibility === 'user_exists') {
            setError('An account with this email already exists. Try resetting your password instead.');
            setLoading(false);
            return;
        }

        if (eligibility === 'request_pending') {
            setError('A request for this email is already pending. Please wait for admin approval.');
            setLoading(false);
            return;
        }

        if (eligibility === 'request_approved') {
            setError('This email has already been approved. Try signing in or resetting your password.');
            setLoading(false);
            return;
        }

        if (eligibility === 'request_rejected') {
            setError('A previous request for this email was rejected. Contact the admin directly.');
            setLoading(false);
            return;
        }

        const { error: insertError } = await supabase
            .from('account_requests')
            .insert({
                full_name: values.full_name,
                email:     values.email,
                role:      'student',
                message:   values.message ?? null,
                status:    'pending',
            });

        if (insertError) {
            setError('Failed to submit request. Please try again.');
        } else {
            setSuccess(true);
        }

        setLoading(false);
    }

    return { loading, error, success, submitRequest };
}