// Supabase Edge Function: send-email
// Deploy with: supabase functions deploy send-email --no-verify-jwt
// Required Secrets (same Gmail/Workspace SMTP you use for Auth):
//   SMTP_USER (e.g. enquiry@myholidayz.in)
//   SMTP_PASS (Gmail App Password)
// Optional Secrets:
//   SMTP_HOST (default smtp.gmail.com), SMTP_PORT (default 465), SMTP_FROM

import nodemailer from 'npm:nodemailer@6';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });

const esc = (v: unknown) =>
  String(v ?? '—')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

function wrapLayout(title: string, badge: string, rowsHtml: string, footerNote: string): string {
  return `<!DOCTYPE html>
<html>
<body style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;background:#F3F4F6;margin:0;padding:24px;color:#111827;">
  <div style="max-width:560px;margin:0 auto;background:#FFFFFF;border-radius:14px;overflow:hidden;border:1px solid #E5E7EB;">
    <div style="background:#15803D;color:#FFFFFF;padding:22px 24px;">
      <div style="font-size:18px;font-weight:800;">My Holidayz</div>
      <div style="font-size:12px;color:#DCFCE7;margin-top:4px;text-transform:uppercase;letter-spacing:1px;">${esc(badge)}</div>
      <h2 style="margin:10px 0 0 0;font-size:20px;color:#FFFFFF;">${esc(title)}</h2>
    </div>
    <div style="padding:22px 24px;">
      <table style="width:100%;border-collapse:collapse;">${rowsHtml}</table>
      <p style="margin-top:18px;font-size:13px;line-height:1.6;color:#374151;">${footerNote}</p>
    </div>
    <div style="background:#F9FAFB;padding:14px 24px;border-top:1px solid #E5E7EB;font-size:11px;color:#6B7280;">
      My Holidayz Reservation Desk · +91 73533 33701 · enquiry@myholidayz.in
    </div>
  </div>
</body>
</html>`;
}

const row = (k: string, v: unknown) =>
  `<tr><td style="padding:8px 0;color:#6B7280;font-size:13px;width:42%;border-bottom:1px solid #F3F4F6;">${esc(k)}</td><td style="padding:8px 0;color:#111827;font-size:13px;font-weight:700;border-bottom:1px solid #F3F4F6;">${esc(v)}</td></tr>`;

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  const user = Deno.env.get('SMTP_USER') || '';
  const pass = Deno.env.get('SMTP_PASS') || '';
  if (!user || !pass) {
    return json({ skipped: true, reason: 'SMTP_USER / SMTP_PASS secrets are not configured yet.' }, 200);
  }

  const host = Deno.env.get('SMTP_HOST') || 'smtp.gmail.com';
  const port = Number(Deno.env.get('SMTP_PORT') || 465);
  const from = Deno.env.get('SMTP_FROM') || `My Holidayz <${user}>`;

  try {
    const body = await req.json();
    const to = String(body?.to || '').trim();
    const kind = String(body?.kind || '');
    const data = (body?.data || {}) as Record<string, unknown>;
    if (!to || !to.includes('@')) return json({ error: 'Valid recipient email is required.' }, 400);

    let subject = 'My Holidayz Update';
    let html = '';

    if (kind === 'booking-submitted') {
      subject = `Booking Request Received – ${data.reference || ''}`;
      html = wrapLayout(
        'Holiday Request Received',
        'Reservation Request',
        [
          row('Reference Number', data.reference),
          row('Member Name', data.memberName),
          row('Membership ID', data.memberId),
          row('Resort', data.resortName),
          row('Check-in / Out', `${data.checkIn || '—'} to ${data.checkOut || '—'}`),
          row('Duration & Guests', `${data.nights || 1} night(s) · ${data.guests || '—'}`),
        ].join(''),
        'Our reservation desk has received your request and is checking partner resort availability. You will receive another update once confirmed.'
      );
    } else if (kind === 'booking-status') {
      subject = `Booking ${data.status || 'Updated'} – ${data.reference || ''}`;
      html = wrapLayout(
        `Booking ${data.status || 'Updated'}`,
        data.voucherNumber ? `Voucher ${data.voucherNumber}` : 'Reservation Status',
        [
          row('Reference Number', data.reference),
          row('Status', data.status),
          ...(data.voucherNumber ? [row('Holiday Voucher No.', data.voucherNumber)] : []),
          row('Resort', data.resortName),
          row('Check-in / Out', `${data.checkIn || '—'} to ${data.checkOut || '—'}`),
          row('Nights', data.nights),
        ].join(''),
        'You can open your booking confirmation or download your official Holiday Voucher PDF directly inside the My Holidayz app.'
      );
    } else if (kind === 'membership-welcome') {
      subject = `Welcome to My Holidayz – ${data.membershipId || ''}`;
      html = wrapLayout(
        'Membership Activated!',
        'Official Welcome',
        [
          row('Member Name', data.name),
          row('Membership ID', data.membershipId),
          row('Plan', data.planName),
          row('Valid Through', data.endDate),
          row('Annual Nights', `${data.annualNights || 7} nights / year`),
        ].join(''),
        'Your Digital Membership Card, QR verification pass, Welcome Letter, Certificate, and Agreement PDFs are now unlocked inside the My Holidayz app.'
      );
    } else {
      return json({ error: 'Unknown email template kind.' }, 400);
    }

    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
    });

    await transporter.sendMail({ from, to, subject, html });
    return json({ sent: true });
  } catch (err) {
    return json({ error: err instanceof Error ? err.message : 'Email send failed.' }, 500);
  }
});
