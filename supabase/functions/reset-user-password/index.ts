import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders });
    }

    try {
        // 1. Verify the caller is an authenticated admin
        const authHeader = req.headers.get('Authorization');
        if (!authHeader) {
            return new Response(JSON.stringify({ error: 'Unauthorized' }), {
                status: 401, headers: corsHeaders,
            });
        }

        // Create a client with the caller's JWT to verify their role
        const callerClient = createClient(
            Deno.env.get('SUPABASE_URL')!,
            Deno.env.get('SUPABASE_ANON_KEY')!,
            { global: { headers: { Authorization: authHeader } } }
        );

        const { data: { user: caller } } = await callerClient.auth.getUser();
        if (!caller) {
            return new Response(JSON.stringify({ error: 'Unauthorized' }), {
                status: 401, headers: corsHeaders,
            });
        }

        // Check caller is admin in your users table
        const { data: callerProfile } = await callerClient
            .from('users')
            .select('role')
            .eq('id', caller.id)
            .single();

        if (!callerProfile || callerProfile.role !== 'admin') {
            return new Response(JSON.stringify({ error: 'Forbidden — admin only' }), {
                status: 403, headers: corsHeaders,
            });
        }

        // 2. Parse request body
        const { userId, newPassword } = await req.json();

        if (!userId || !newPassword) {
            return new Response(JSON.stringify({ error: 'userId and newPassword are required' }), {
                status: 400, headers: corsHeaders,
            });
        }

        if (newPassword.length < 8) {
            return new Response(JSON.stringify({ error: 'Password must be at least 8 characters' }), {
                status: 400, headers: corsHeaders,
            });
        }

        // 3. Use service role client to update the password
        const adminClient = createClient(
            Deno.env.get('SUPABASE_URL')!,
            Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
        );

        const { error } = await adminClient.auth.admin.updateUserById(userId, {
            password: newPassword,
        });

        if (error) {
            return new Response(JSON.stringify({ error: error.message }), {
                status: 500, headers: corsHeaders,
            });
        }

        return new Response(JSON.stringify({ success: true }), {
            status: 200, headers: corsHeaders,
        });

    } catch (err) {
        return new Response(JSON.stringify({ error: 'Internal server error' }), {
            status: 500, headers: corsHeaders,
        });
    }
});