import RazorpayCheckout from 'react-native-razorpay';
import { MemberRow, SUPABASE_ANON_KEY, SUPABASE_URL } from './supabase';
import { Payment } from './types';

export const RAZORPAY_KEY_ID = 'rzp_live_UEzT4u4sNLE2jt';

interface CreateOrderResponse {
  orderId: string;
  amountPaise: number;
  currency: string;
  keyId?: string;
  error?: string;
}

interface VerifyPaymentResponse {
  verified: boolean;
  paidAt: string;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  member?: MemberRow;
  payment?: Payment;
  error?: string;
}

async function invokeRazorpayEdge<T extends { error?: string }>(body: Record<string, unknown>): Promise<T> {
  const res = await fetch(`${SUPABASE_URL}/functions/v1/razorpay`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
    },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  let parsed: T | null = null;
  try {
    parsed = text ? (JSON.parse(text) as T) : null;
  } catch {
    parsed = null;
  }
  if (!res.ok) {
    throw new Error(parsed?.error || (text && text.length < 220 ? text : `Payment server returned HTTP ${res.status}.`));
  }
  if (!parsed) {
    throw new Error('Empty response from payment server.');
  }
  return parsed;
}

/**
 * Runs the server-validated Razorpay payment flow:
 * 1) Calls the `razorpay` Supabase Edge Function (`create-order`),
 * 2) Opens the native Razorpay checkout popup inside the app,
 * 3) Verifies the Razorpay cryptographic signature server-side (`verify-payment`) before marking Paid.
 */
export async function processRazorpayPayment(opts: {
  payment: Payment;
  memberKey: string;
  prefill: { name?: string; email?: string; contact?: string };
}): Promise<Payment> {
  const { payment, memberKey, prefill } = opts;
  if (!payment.amount || payment.amount <= 0) {
    throw new Error('Payable amount must be greater than ₹0.');
  }

  const orderData = await invokeRazorpayEdge<CreateOrderResponse>({
    action: 'create-order',
    paymentId: payment.id,
    memberId: memberKey,
    amountINR: payment.amount,
    kind: payment.kind,
    reference: payment.reference || payment.bookingRef || payment.id,
    receipt: (payment.reference || payment.id).slice(0, 40),
  });

  if (!orderData?.orderId) {
    throw new Error(orderData?.error || 'Could not initialize payment order on the server.');
  }

  const checkoutResult = await RazorpayCheckout.open({
    key: orderData.keyId || RAZORPAY_KEY_ID,
    amount: orderData.amountPaise,
    currency: orderData.currency || 'INR',
    name: 'My Holidayz',
    description: payment.title,
    order_id: orderData.orderId,
    prefill: {
      name: prefill.name || '',
      email: prefill.email || '',
      contact: prefill.contact || '',
    },
    notes: {
      membership_id: memberKey,
      reference: payment.reference || payment.id,
    },
    theme: { color: '#15803D' },
  });

  if (!checkoutResult?.razorpay_payment_id || !checkoutResult?.razorpay_signature) {
    throw new Error('Incomplete payment response from Razorpay.');
  }

  const paidPayload: Payment = {
    ...payment,
    status: 'Paid',
    razorpayOrderId: checkoutResult.razorpay_order_id || orderData.orderId,
    razorpayPaymentId: checkoutResult.razorpay_payment_id,
  };

  const verifyData = await invokeRazorpayEdge<VerifyPaymentResponse>({
    action: 'verify-payment',
    paymentId: payment.id,
    memberKey,
    paymentPayload: paidPayload,
    razorpayOrderId: checkoutResult.razorpay_order_id || orderData.orderId,
    razorpayPaymentId: checkoutResult.razorpay_payment_id,
    razorpaySignature: checkoutResult.razorpay_signature,
  });

  if (!verifyData?.verified) {
    throw new Error(verifyData?.error || 'Payment signature verification failed.');
  }

  return {
    ...paidPayload,
    paidAt: verifyData.paidAt || new Date().toISOString(),
    updatedAt: verifyData.paidAt || new Date().toISOString(),
  };
}

/**
 * Purchases a new My Holidayz membership plan via Razorpay and automatically provisions an active
 * `members` row, entitlement ledger allocation, and paid receipt on the server after signature verification.
 */
export async function purchaseMembershipPlan(opts: {
  planId: string;
  planName: string;
  priceINR: number;
  applicant: { name: string; email: string; phone: string; pin: string };
}): Promise<{ member: MemberRow; payment: Payment }> {
  const { planId, planName, priceINR, applicant } = opts;
  const orderData = await invokeRazorpayEdge<CreateOrderResponse>({
    action: 'create-order',
    kind: 'New Membership',
    planId,
    amountINR: priceINR,
    receipt: `JOIN-${planId}-${Date.now().toString().slice(-6)}`.slice(0, 40),
  });

  if (!orderData?.orderId) {
    throw new Error(orderData?.error || 'Could not initialize Razorpay checkout for this plan.');
  }

  const checkoutResult = await RazorpayCheckout.open({
    key: orderData.keyId || RAZORPAY_KEY_ID,
    amount: orderData.amountPaise,
    currency: orderData.currency || 'INR',
    name: 'My Holidayz',
    description: `${planName} Enrolment`,
    order_id: orderData.orderId,
    prefill: {
      name: applicant.name,
      email: applicant.email,
      contact: applicant.phone,
    },
    notes: {
      plan_id: planId,
      applicant_email: applicant.email,
    },
    theme: { color: '#15803D' },
  });

  if (!checkoutResult?.razorpay_payment_id || !checkoutResult?.razorpay_signature) {
    throw new Error('Incomplete payment response from Razorpay.');
  }

  const verifyData = await invokeRazorpayEdge<VerifyPaymentResponse>({
    action: 'verify-payment',
    razorpayOrderId: checkoutResult.razorpay_order_id || orderData.orderId,
    razorpayPaymentId: checkoutResult.razorpay_payment_id,
    razorpaySignature: checkoutResult.razorpay_signature,
    purchasePlan: {
      planId,
      name: applicant.name,
      email: applicant.email,
      phone: applicant.phone,
      pin: applicant.pin,
    },
  });

  if (!verifyData?.verified || !verifyData.member || !verifyData.payment) {
    throw new Error(verifyData?.error || 'Payment verification succeeded but membership activation failed.');
  }

  return {
    member: verifyData.member,
    payment: verifyData.payment,
  };
}

/**
 * Normalizes Razorpay SDK rejections into a clean user-facing result.
 * On Android, dismissing the Razorpay popup or cancelling bank/UPI auth often returns
 * `BAD_REQUEST_ERROR` with `source: "customer"` and `description: "undefined"` (no "cancel" keyword).
 */
export function formatRazorpayError(err: any): { cancelled: boolean; message: string } {
  const code = err?.code;
  const rawDesc = typeof err?.description === 'string' ? err.description.trim() : '';
  const rawMsg = typeof err?.message === 'string' ? err.message.trim() : '';

  let parsed: any = null;
  const candidateJson = rawDesc.startsWith('{') ? rawDesc : rawMsg.startsWith('{') ? rawMsg : '';
  if (candidateJson) {
    try {
      const obj = JSON.parse(candidateJson);
      parsed = obj?.error || obj;
    } catch {
      parsed = null;
    }
  }

  const desc = (typeof parsed?.description === 'string' ? parsed.description.trim() : rawDesc || rawMsg).trim();
  const reason = String(parsed?.reason || err?.reason || '').toLowerCase();
  const source = String(parsed?.source || err?.source || '').toLowerCase();
  const step = String(parsed?.step || err?.step || '').toLowerCase();
  const descLower = desc.toLowerCase();

  const isEmptyOrUndef = !descLower || descLower === 'undefined' || descLower === 'null';
  const cancelled =
    code === 0 ||
    code === 2 ||
    /cancel|dismiss|closed/.test(descLower) ||
    /cancel/.test(reason) ||
    (source === 'customer' && (isEmptyOrUndef || step === 'payment_authentication' || reason === 'payment_error'));

  if (cancelled) {
    return { cancelled: true, message: 'Payment was cancelled.' };
  }

  if (isEmptyOrUndef) {
    return { cancelled: false, message: 'Payment could not be completed. Please try again.' };
  }

  return { cancelled: false, message: desc };
}
