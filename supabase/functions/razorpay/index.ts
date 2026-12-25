// Supabase Edge Function: razorpay
// Deploy with: supabase functions deploy razorpay
// Required Secrets: RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET
// (SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are injected automatically by Supabase)

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });

async function hmacSha256Hex(secret: string, message: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(message));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

const PLAN_CATALOG: Record<
  string,
  {
    dbPlanId: string;
    planName: string;
    tierColor: 'red' | 'purple';
    years: number;
    priceINR: number;
    annualNights: number;
    prefix: string;
  }
> = {
  'red-5': {
    dbPlanId: 'plan-red-5yr',
    planName: 'Red Membership (5 Years)',
    tierColor: 'red',
    years: 5,
    priceINR: 499999,
    annualNights: 7,
    prefix: 'MYH-RED',
  },
  'red-10': {
    dbPlanId: 'plan-red-10yr',
    planName: 'Red Membership (10 Years)',
    tierColor: 'red',
    years: 10,
    priceINR: 899999,
    annualNights: 7,
    prefix: 'MYH-RED',
  },
  'purple-5': {
    dbPlanId: 'plan-purple-5yr',
    planName: 'Purple Membership (5 Years)',
    tierColor: 'purple',
    years: 5,
    priceINR: 799999,
    annualNights: 7,
    prefix: 'MYH-PUR',
  },
  'purple-10': {
    dbPlanId: 'plan-purple-10yr',
    planName: 'Purple Membership (10 Years)',
    tierColor: 'purple',
    years: 10,
    priceINR: 1399999,
    annualNights: 7,
    prefix: 'MYH-PUR',
  },
};

function addYearsMinusOneDay(startISO: string, years: number): string {
  const [y, m, d] = startISO.split('-').map(Number);
  const dt = new Date(Date.UTC(y + years, m - 1, d));
  dt.setUTCDate(dt.getUTCDate() - 1);
  return dt.toISOString().slice(0, 10);
}

async function generateUniqueMembershipId(
  sb: ReturnType<typeof createClient>,
  prefix: string
): Promise<string> {
  for (let i = 0; i < 10; i++) {
    const num = Math.floor(1000 + Math.random() * 9000);
    const candidate = `${prefix}-${num}`;
    const { data } = await sb.from('members').select('membership_id').eq('membership_id', candidate).maybeSingle();
    if (!data) return candidate;
  }
  return `${prefix}-${Date.now().toString().slice(-5)}`;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  const keyId = Deno.env.get('RAZORPAY_KEY_ID') || '';
  const keySecret = Deno.env.get('RAZORPAY_KEY_SECRET') || '';
  if (!keyId || !keySecret) {
    return json({ error: 'Razorpay server secrets (RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET) are not configured.' }, 500);
  }

  const authHeader = 'Basic ' + btoa(`${keyId}:${keySecret}`);

  try {
    const body = await req.json();
    const action = body?.action;

    if (action === 'create-order') {
      const planId = String(body?.planId || '');
      const catalogPlan = planId && body?.kind === 'New Membership' ? PLAN_CATALOG[planId] : undefined;
      if (body?.kind === 'New Membership' && !catalogPlan) {
        return json({ error: 'Invalid membership plan selected.' }, 400);
      }
      const amountINR = catalogPlan ? catalogPlan.priceINR : Number(body?.amountINR || 0);
      if (!Number.isFinite(amountINR) || amountINR <= 0) {
        return json({ error: 'A valid positive amountINR is required.' }, 400);
      }
      const amountPaise = Math.round(amountINR * 100);
      const receipt = String(body?.receipt || `rcpt_${Date.now()}`).slice(0, 40);

      const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: {
          Authorization: authHeader,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: amountPaise,
          currency: 'INR',
          receipt,
          notes: {
            member_id: String(body?.memberId || ''),
            payment_id: String(body?.paymentId || ''),
            kind: String(body?.kind || ''),
            reference: String(body?.reference || ''),
          },
        }),
      });

      const order = await rzpRes.json();
      if (!rzpRes.ok || !order?.id) {
        return json({ error: order?.error?.description || 'Failed to create Razorpay order.' }, 400);
      }

      return json({
        orderId: order.id,
        amountPaise: order.amount,
        currency: order.currency,
        keyId,
      });
    }

    if (action === 'verify-payment') {
      const orderId = String(body?.razorpayOrderId || '');
      const rzpPaymentId = String(body?.razorpayPaymentId || '');
      const signature = String(body?.razorpaySignature || '');

      if (!orderId || !rzpPaymentId || !signature) {
        return json({ error: 'Missing Razorpay verification parameters.' }, 400);
      }

      const expected = await hmacSha256Hex(keySecret, `${orderId}|${rzpPaymentId}`);
      if (!timingSafeEqual(expected, signature.toLowerCase())) {
        return json({ error: 'Invalid payment signature.' }, 400);
      }

      const paidAt = new Date().toISOString();
      const paymentId = String(body?.paymentId || '');
      const memberKey = String(body?.memberKey || '');
      const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
      const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';

      if (body?.purchasePlan) {
        const plan = PLAN_CATALOG[String(body.purchasePlan?.planId || '')];
        if (!plan) {
          return json({ error: 'Invalid membership plan in purchase payload.' }, 400);
        }
        if (!supabaseUrl || !serviceKey) {
          return json({ error: 'Supabase service role environment is missing on the Edge Function.' }, 500);
        }
        const applicantName = String(body.purchasePlan?.name || '').trim();
        const applicantEmail = String(body.purchasePlan?.email || '').trim().toLowerCase();
        const applicantPhone = String(body.purchasePlan?.phone || '').trim();
        const rawPin = String(body.purchasePlan?.pin || '').replace(/\D/g, '');
        const pin = /^\d{6}$/.test(rawPin) ? rawPin : String(Math.floor(100000 + Math.random() * 900000));
        if (!applicantName || !applicantEmail || !applicantPhone) {
          return json({ error: 'Applicant name, email, and phone are required to activate membership.' }, 400);
        }

        const sb = createClient(supabaseUrl, serviceKey);
        const startDate = paidAt.slice(0, 10);
        const endDate = addYearsMinusOneDay(startDate, plan.years);
        const membershipId = await generateUniqueMembershipId(sb, plan.prefix);

        const { data: insertedMember, error: memberErr } = await sb
          .from('members')
          .insert({
            membership_id: membershipId,
            name: applicantName,
            email: applicantEmail,
            phone: applicantPhone,
            pin,
            role: 'member',
            plan_id: plan.dbPlanId,
            plan_name: plan.planName,
            tier_color: plan.tierColor,
            status: 'Active',
            start_date: startDate,
            end_date: endDate,
            annual_nights: plan.annualNights,
            used_nights_this_year: 0,
            remaining_nights: plan.annualNights,
          })
          .select('*')
          .single();

        if (memberErr || !insertedMember) {
          return json({ error: memberErr?.message || 'Payment verified, but member record creation failed.' }, 500);
        }

        await sb.from('entitlement_ledger').insert({
          member_id: membershipId,
          date: startDate,
          type: 'Annual Allocation',
          nights: plan.annualNights,
          balance_after: plan.annualNights,
          reference_id: `ALLOC-${startDate.slice(0, 4)}`,
          description: `Annual ${plan.annualNights}-night vacation quota credited on activation (${plan.planName})`,
        });

        const newPaymentId = paymentId || `pay_${Date.now().toString(36)}`;
        const createdPayment = {
          id: newPaymentId,
          title: `${plan.planName} – Enrolment`,
          kind: 'New Membership',
          amount: plan.priceINR,
          status: 'Paid',
          paidAt,
          reference: membershipId,
          razorpayOrderId: orderId,
          razorpayPaymentId: rzpPaymentId,
          updatedAt: paidAt,
        };

        await sb.from('app_payments').upsert({
          id: newPaymentId,
          member_key: membershipId,
          payload: createdPayment,
          updated_at: paidAt,
        });

        try {
          await sb.from('leads').insert({
            enquiry_number: `MYH-JOIN-${membershipId.slice(-4)}`,
            name: applicantName,
            phone: applicantPhone,
            email: applicantEmail,
            interested_plan: plan.planName,
            source: 'My Holidayz App – Direct Checkout',
            status: 'Converted',
            priority: 'High',
            notes: [`Activated ${membershipId} via Razorpay (${rzpPaymentId})`],
          });
        } catch {
          // Non-fatal sales audit trail
        }

        try {
          await fetch(`${supabaseUrl}/functions/v1/send-email`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${serviceKey}`,
            },
            body: JSON.stringify({
              to: applicantEmail,
              kind: 'membership-welcome',
              data: {
                name: applicantName,
                membershipId,
                planName: plan.planName,
                endDate,
                annualNights: plan.annualNights,
              },
            }),
          });
        } catch {
          // Non-fatal welcome email
        }

        return json({
          verified: true,
          paidAt,
          razorpayOrderId: orderId,
          razorpayPaymentId: rzpPaymentId,
          member: insertedMember,
          payment: createdPayment,
        });
      }

      if (supabaseUrl && serviceKey && paymentId && memberKey && body?.paymentPayload) {
        const sb = createClient(supabaseUrl, serviceKey);
        const updatedPayload = {
          ...body.paymentPayload,
          id: paymentId,
          status: 'Paid',
          paidAt,
          razorpayOrderId: orderId,
          razorpayPaymentId: rzpPaymentId,
        };
        await sb.from('app_payments').upsert({
          id: paymentId,
          member_key: memberKey,
          payload: updatedPayload,
          updated_at: paidAt,
        });
      }

      return json({
        verified: true,
        paidAt,
        razorpayOrderId: orderId,
        razorpayPaymentId: rzpPaymentId,
      });
    }

    return json({ error: 'Unknown action.' }, 400);
  } catch (err) {
    return json({ error: err instanceof Error ? err.message : 'Unexpected payment server error.' }, 500);
  }
});
