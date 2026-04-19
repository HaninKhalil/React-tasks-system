import { createClient } from "@supabase/supabase-js";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

function generatePassword(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789!@#$";
  let password = "";
  for (let i = 0; i < 12; i++) {
    password += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return password;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  let request_id: string | null = null;
  let direct_email: string | null = null;
  let direct_name: string | null = null;
  let direct_role: string | null = null;

  try {
    const text = await req.text();
    console.log('Raw body received:', text);

    if (!text || text.trim() === '') {
      return new Response(
        JSON.stringify({ error: 'Empty request body' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const body = JSON.parse(text);
    request_id = body?.request_id ?? null;
    direct_email = body?.direct_email ?? null;
    direct_name = body?.direct_name ?? null;
    direct_role = body?.direct_role ?? null;

  } catch (parseErr) {
    return new Response(
      JSON.stringify({ error: 'Invalid JSON body', details: String(parseErr) }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }

  try {
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      { auth: { autoRefreshToken: false, persistSession: false } }
    );

    const siteUrl = Deno.env.get('SITE_URL') ?? 'http://localhost:5173';
    const resendKey = Deno.env.get('RESEND_API_KEY') ?? '';

    // ── DIRECT CREATION FLOW ──────────────────────────────────────────
    if (!request_id && direct_email) {
      const tempPassword = generatePassword();

      const { data: authData, error: createError } = await supabaseAdmin.auth.admin.createUser({
        email: direct_email,
        password: tempPassword,
        email_confirm: true,
        user_metadata: { full_name: direct_name, role: direct_role },
      });

      if (createError) {
        if (createError.message.includes('already been registered')) {
          return new Response(
            JSON.stringify({ error: 'A user with this email already exists' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }
        return new Response(
          JSON.stringify({ error: 'Failed to create user', details: createError.message }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      await supabaseAdmin.from('users').upsert({
        id: authData.user.id,
        email: direct_email,
        full_name: direct_name,
        role: direct_role,
      });

      await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: 'Task Manager <onboarding@resend.dev>',
          to: direct_email,
          subject: 'Your Task Manager account has been created',
          html: `
            <div style="font-family:Arial,sans-serif;background:#f5f3ff;padding:40px 20px;">
              <div style="background:#fff;border-radius:16px;max-width:480px;margin:0 auto;padding:40px;">
                <div style="font-size:22px;font-weight:700;color:#6C3EB6;margin-bottom:20px;">Task Manager</div>
                <h1 style="font-size:20px;color:#1C1C1E;margin:0 0 12px;">Your account is ready</h1>
                <p style="font-size:15px;color:#6E6E73;line-height:1.6;margin:0 0 16px;">
                  Hi <strong>${direct_name}</strong>, your account has been created by your instructor.
                </p>
                <div style="background:#f5f3ff;border:1px solid #D8CDFF;border-radius:10px;padding:18px 20px;margin:20px 0;">
                  <p style="margin:0 0 10px;font-size:14px;"><strong style="color:#9B6DE3;">Email:</strong> ${direct_email}</p>
                  <p style="margin:0 0 10px;font-size:14px;"><strong style="color:#9B6DE3;">Password:</strong> <code style="background:#ede8ff;padding:2px 8px;border-radius:4px;">${tempPassword}</code></p>
                  <p style="margin:0;font-size:14px;"><strong style="color:#9B6DE3;">Role:</strong> ${direct_role}</p>
                </div>
                <a href="${siteUrl}/login" style="display:block;text-align:center;background:linear-gradient(135deg,#E56ACF,#6C3EB6);color:#fff;text-decoration:none;padding:12px 28px;border-radius:10px;font-size:15px;font-weight:600;margin:8px 0 24px;">
                  Sign in to Task Manager
                </a>
                <p style="font-size:13px;color:#E56ACF;background:#fce8f8;border-radius:8px;padding:10px 14px;margin:0;">
                  Please change your password after your first login.
                </p>
              </div>
            </div>
          `,
        }),
      });

      return new Response(
        JSON.stringify({ success: true, message: `Account created and email sent to ${direct_email}` }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // ── APPROVAL FLOW ─────────────────────────────────────────────────
    if (!request_id) {
      return new Response(
        JSON.stringify({ error: 'request_id is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { data: request, error: fetchError } = await supabaseAdmin
      .from('account_requests')
      .select('*')
      .eq('id', request_id)
      .single();

    if (fetchError || !request) {
      return new Response(
        JSON.stringify({ error: 'Request not found', details: fetchError?.message }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (request.status === 'approved') {
      return new Response(
        JSON.stringify({ error: 'Already approved' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const tempPassword = generatePassword();

    const { data: authData, error: createError } = await supabaseAdmin.auth.admin.createUser({
      email: request.email,
      password: tempPassword,
      email_confirm: true,
      user_metadata: {
        full_name: request.full_name,
        role: request.role,
      },
    });

    if (createError) {
      if (createError.message.includes('already been registered')) {
        await supabaseAdmin
          .from('account_requests')
          .update({ status: 'approved' })
          .eq('id', request_id);

        return new Response(
          JSON.stringify({ success: true, message: 'User already exists. Request marked as approved.' }),
          { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      return new Response(
        JSON.stringify({ error: 'Failed to create user', details: createError.message }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    await supabaseAdmin
      .from('users')
      .upsert({
        id: authData.user.id,
        email: request.email,
        full_name: request.full_name,
        role: request.role,
      });

    await supabaseAdmin
      .from('account_requests')
      .update({ status: 'approved' })
      .eq('id', request_id);

    const emailRes = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${resendKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'Task Manager <onboarding@resend.dev>',
        to: request.email,
        subject: 'Your Task Manager account has been approved',
        html: `
          <div style="margin:0;padding:40px 20px;background-color:#F4F6FF;font-family:'Segoe UI',Arial,sans-serif;">
  <div style="background:#ffffff;border-radius:16px;max-width:520px;margin:0 auto;overflow:hidden;box-shadow:0 4px 24px rgba(79,106,245,0.08);">

    <!-- Header -->
    <div style="background:linear-gradient(135deg,#6C54E8,#4F6AF5);padding:36px 48px 32px;">
      <p style="margin:0;font-size:22px;font-weight:700;color:#ffffff;letter-spacing:-0.3px;">Cohort</p>
      <p style="margin:6px 0 0;font-size:13px;color:rgba(255,255,255,0.75);letter-spacing:0.5px;text-transform:uppercase;">Student Collaboration System</p>
    </div>

    <!-- Body -->
    <div style="padding:40px 48px 32px;">
      <h1 style="margin:0 0 8px;font-size:24px;font-weight:700;color:#1A1F36;letter-spacing:-0.3px;">
        Your account is ready 🎉
      </h1>
      <p style="margin:0 0 24px;font-size:14px;color:#5A6390;line-height:1.6;">
        Hi <strong style="color:#1A1F36;">${request.full_name}</strong>, your account request has been approved.
        You can now sign in to Cohort using the credentials below.
      </p>

      <!-- Divider -->
      <div style="height:1px;background:#EEF0F8;margin:0 0 28px;"></div>

      <!-- Credentials box -->
      <div style="background:#F4F6FF;border:1px solid #C7D0F8;border-radius:12px;padding:20px 24px;margin-bottom:28px;">
        <p style="margin:0 0 6px;font-size:11px;font-weight:600;color:#7B93F8;text-transform:uppercase;letter-spacing:1px;">Your login details</p>
        <div style="height:1px;background:#DDE3FB;margin:10px 0 16px;"></div>

        <p style="margin:0 0 12px;font-size:14px;color:#1A1F36;">
          <span style="color:#5A6390;display:inline-block;width:140px;">Email</span>
          <span style="font-family:monospace;font-size:13px;color:#4F6AF5;">${request.email}</span>
        </p>

        <p style="margin:0 0 12px;font-size:14px;color:#1A1F36;">
          <span style="color:#5A6390;display:inline-block;width:140px;">Temporary password</span>
          <span style="font-family:monospace;font-size:13px;background:#E8EDFF;color:#2D4BE0;padding:3px 10px;border-radius:6px;">${tempPassword}</span>
        </p>

        <p style="margin:0;font-size:14px;color:#1A1F36;">
          <span style="color:#5A6390;display:inline-block;width:140px;">Role</span>
          <span style="font-size:13px;background:#E8EDFF;color:#2D4BE0;padding:3px 10px;border-radius:6px;text-transform:capitalize;">${request.role}</span>
        </p>
      </div>

      <!-- CTA -->
      <table cellpadding="0" cellspacing="0" style="margin-bottom:28px;">
        <tr>
          <td style="border-radius:10px;background:linear-gradient(135deg,#6C54E8,#4F6AF5);">
            <a href="${siteUrl}/login"
               style="display:inline-block;padding:14px 32px;font-size:15px;font-weight:600;color:#ffffff;text-decoration:none;border-radius:10px;letter-spacing:0.2px;">
              Sign in to Cohort →
            </a>
          </td>
        </tr>
      </table>

      <!-- Security warning -->
      <div style="background:#FFF7ED;border:1px solid #FED7AA;border-radius:10px;padding:14px 18px;margin-bottom:28px;">
        <p style="margin:0;font-size:13px;color:#92400E;line-height:1.6;">
          🔒 &nbsp;For your security, please <strong>change your password</strong> immediately after your first login.
          Go to your profile page to update it.
        </p>
      </div>

      <!-- Divider -->
      <div style="height:1px;background:#EEF0F8;margin:0 0 24px;"></div>

      <p style="margin:0;font-size:13px;color:#9AA0BD;line-height:1.7;">
        If you did not request an account or received this email by mistake, please disregard it.
        No action is required on your part.
      </p>
    </div>

    <!-- Footer -->
    <div style="background:#F8F9FF;padding:20px 48px;border-top:1px solid #EEF0F8;">
      <p style="margin:0;font-size:12px;color:#9AA0BD;line-height:1.6;">
        This email was sent by <strong style="color:#5A6390;">Cohort</strong> — Rafik Hariri University &nbsp;·&nbsp; Computer Science &amp; Math Department
      </p>
      <p style="margin:6px 0 0;font-size:12px;color:#C4C9E0;">
        Please do not reply to this email. This mailbox is not monitored.
      </p>
    </div>

  </div>
</div>
        `,
      }),
    });

    const emailData = await emailRes.json();
    console.log('Email send result:', emailRes.status, emailData);

    return new Response(
      JSON.stringify({
        success: true,
        message: `Account created and invitation sent to ${request.email}`,
        temp_password: tempPassword,
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (err) {
    return new Response(
      JSON.stringify({ error: 'Unexpected error', details: String(err) }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});