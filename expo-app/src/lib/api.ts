import * as FileSystem from 'expo-file-system/legacy';
import { supabase, MemberRow, SUPABASE_URL, SUPABASE_ANON_KEY } from './supabase';
import { Booking, BookingStatus, FamilyMember, LedgerRow, Payment, PENDING_STATUSES, ServiceRequest, SupportTicket } from './types';
import { refNo } from './store';

export const APP_VERSION = '1.2.0';
export const BUILD_CODE = 6;
export const DEFAULT_APK_URL = 'https://github.com/utkarshmakwana/myholiday/releases/download/latest-expo-apk/MyHoliday-App.apk';

// ---------- small utils ----------
export const digits = (s: string) => (s || '').replace(/\D/g, '');
export const last10 = (s: string) => digits(s).slice(-10);
/** Today's date in the device's local time zone (not UTC). */
export const todayISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${`${d.getMonth() + 1}`.padStart(2, '0')}-${`${d.getDate()}`.padStart(2, '0')}`;
};
export const inr = (n: number) => `₹${Math.round(n).toLocaleString('en-IN')}`;

export function parseISO(d: string): Date {
  const [y, m, day] = d.split('-').map(Number);
  return new Date(y, (m || 1) - 1, day || 1);
}
export function toISO(d: Date): string {
  const m = `${d.getMonth() + 1}`.padStart(2, '0');
  const day = `${d.getDate()}`.padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}
export const addDays = (iso: string, n: number) => {
  const d = parseISO(iso);
  d.setDate(d.getDate() + n);
  return toISO(d);
};
export const nightsBetween = (a: string, b: string) => Math.round((parseISO(b).getTime() - parseISO(a).getTime()) / 86400000);
export function fmtDate(iso?: string | null): string {
  if (!iso) return '—';
  const d = parseISO(iso.slice(0, 10));
  if (isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}
export const isValidISO = (s: string) => {
  const clean = (s || '').trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(clean)) return false;
  const [y, m, day] = clean.split('-').map(Number);
  if (m < 1 || m > 12 || day < 1 || day > 31) return false;
  const d = new Date(y, m - 1, day);
  return d.getFullYear() === y && d.getMonth() === m - 1 && d.getDate() === day;
};
export const isValidDOB = (s: string) => {
  if (!isValidISO(s)) return false;
  const clean = s.trim();
  const year = Number(clean.slice(0, 4));
  return year >= 1900 && clean <= todayISO();
};
export const isValidEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s.trim());
export const maskPhone = (p: string) => {
  const d = last10(p);
  return d.length === 10 ? `+91 ${d.slice(0, 2)}XXXXX${d.slice(7)}` : p;
};
export const maskEmail = (e: string) => {
  const parts = (e || '').trim().split('@');
  if (parts.length !== 2) return e;
  const [local, domain] = parts;
  const shown = local.slice(0, Math.min(2, local.length));
  return `${shown}${'*'.repeat(Math.max(2, local.length - shown.length))}@${domain}`;
};

export function compareVersions(a: string, b: string): number {
  const pa = a.split('.').map(Number);
  const pb = b.split('.').map(Number);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] || 0) - (pb[i] || 0);
    if (d !== 0) return d > 0 ? 1 : -1;
  }
  return 0;
}

// ---------- connectivity & app config ----------
/** Online if ANY probe gets an HTTP response (any status). Probes the app's own backend first, so a blocked third-party host can't strand users. */
export async function checkConnectivity(timeoutMs = 6000): Promise<boolean> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  const probe = (url: string, init?: RequestInit) =>
    fetch(url, { method: 'GET', signal: ctrl.signal, ...init }).then(
      () => true,
      () => false
    );
  try {
    const results = await Promise.all([
      probe(`${SUPABASE_URL}/rest/v1/`, { headers: { apikey: SUPABASE_ANON_KEY } }),
      probe('https://clients3.google.com/generate_204'),
    ]);
    return results.some(Boolean);
  } finally {
    clearTimeout(t);
  }
}

export interface AppConfig {
  latestVersion: string;
  minVersion: string | null;
  announcement: string | null;
  releaseNotes: string | null;
  apkUrl: string;
  otaRevision: number;
}

export async function fetchAppConfig(): Promise<AppConfig | null> {
  try {
    const { data } = await supabase.from('app_ota_config').select('*').eq('id', 'android-prod').single();
    if (!data) return null;
    return {
      latestVersion: data.latest_version || APP_VERSION,
      minVersion: data.min_supported_version || null,
      announcement: data.announcement || null,
      releaseNotes: data.release_notes || null,
      apkUrl: data.apk_url || DEFAULT_APK_URL,
      otaRevision: data.ota_revision || 1,
    };
  } catch {
    return null;
  }
}

// ---------- members ----------
/** Every member column except `pin` – the PIN is only ever compared server-side, never downloaded. */
const MEMBER_COLS = 'id,membership_id,name,email,phone,role,plan_id,plan_name,tier_color,status,start_date,end_date,annual_nights,used_nights_this_year,remaining_nights';

/** Phones are stored in mixed formats ("+91 73533 33701"), so match the digit sequence server-side, then confirm exactly. */
export async function findMemberByPhone(phone: string): Promise<MemberRow | null> {
  const target = last10(phone);
  if (target.length !== 10) return null;
  const { data, error } = await supabase.from('members').select(MEMBER_COLS).ilike('phone', `%${target.split('').join('%')}`).limit(20);
  if (error) throw new Error(error.message);
  return ((data as unknown as MemberRow[] | null) || []).find((m) => last10(m.phone) === target && m.role === 'member') || null;
}

export async function findMemberByEmail(email: string): Promise<MemberRow | null> {
  const clean = email.trim().replace(/[%_]/g, '');
  const { data, error } = await supabase.from('members').select(MEMBER_COLS).ilike('email', clean).eq('role', 'member').limit(1); // staff sign in with ID + PIN only
  if (error) throw new Error(error.message);
  return ((data as unknown as MemberRow[] | null) || [])[0] || null;
}

export async function findMemberById(id: string): Promise<MemberRow | null> {
  const { data, error } = await supabase.from('members').select(MEMBER_COLS).eq('membership_id', id.trim().toUpperCase()).maybeSingle();
  if (error) throw new Error(error.message);
  return (data as unknown as MemberRow) || null;
}

export async function loginWithPin(id: string, pin: string): Promise<MemberRow | null> {
  const { data, error } = await supabase.from('members').select(MEMBER_COLS).eq('membership_id', id.trim().toUpperCase()).eq('pin', pin.trim()).maybeSingle();
  if (error) throw new Error(error.message);
  return (data as unknown as MemberRow) || null;
}

/** Sends a real 6-digit Email OTP via Supabase Auth. */
export async function sendEmailOtp(email: string): Promise<void> {
  const clean = email.trim().toLowerCase();
  const { error } = await supabase.auth.signInWithOtp({
    email: clean,
    options: { shouldCreateUser: true },
  });
  if (error) throw new Error(error.message);
}

/** Verifies the 6-digit Email OTP against Supabase Auth. */
export async function verifyEmailOtp(email: string, token: string): Promise<void> {
  const clean = email.trim().toLowerCase();
  const { error } = await supabase.auth.verifyOtp({
    email: clean,
    token: token.trim(),
    type: 'email',
  });
  if (error) throw new Error(error.message);
}

/** Throws if the write fails, so callers never report success for an update that didn't happen. */
export async function updateMember(membershipId: string, patch: Partial<MemberRow>) {
  const { error } = await supabase.from('members').update(patch).eq('membership_id', membershipId);
  if (error) throw new Error(error.message);
}

export interface RemoteServiceRequest {
  id: string;
  memberKey: string;
  payload: ServiceRequest;
  updatedAt: string;
}

/** Fetches Profile Change requests across all members for Admin review. */
export async function fetchProfileChangeRequests(): Promise<RemoteServiceRequest[]> {
  const { data, error } = await supabase
    .from('app_service_requests')
    .select('id, member_key, payload, updated_at')
    .order('updated_at', { ascending: false })
    .limit(100);
  if (error) throw new Error(error.message);
  return ((data as Array<{ id: string; member_key: string; payload: ServiceRequest; updated_at: string }> | null) || [])
    .filter((r) => r.payload?.kind === 'Profile Change')
    .map((r) => ({ id: r.id, memberKey: r.member_key, payload: r.payload, updatedAt: r.updated_at }));
}

/** Applies approved profile changes to `members` (if any) and updates the request status in Supabase. */
export async function resolveProfileChangeRequest(
  row: RemoteServiceRequest,
  decision: 'Approved' | 'Rejected'
): Promise<void> {
  if (decision === 'Approved') {
    const c = row.payload.changes || {};
    const patch: Partial<MemberRow> = {};
    if (c.name && c.name.trim()) patch.name = c.name.trim();
    if (c.email && c.email.trim()) patch.email = c.email.trim().toLowerCase();
    if (c.phone && digits(c.phone).length >= 7) patch.phone = `${c.countryCode || '+91'} ${digits(c.phone)}`;
    if (Object.keys(patch).length > 0) {
      await updateMember(row.memberKey, patch);
    }
  }
  const updatedPayload: ServiceRequest = {
    ...row.payload,
    status: decision,
    resolvedAt: new Date().toISOString(),
  };
  const { error } = await supabase
    .from('app_service_requests')
    .upsert({ id: row.id, member_key: row.memberKey, payload: updatedPayload, updated_at: new Date().toISOString() });
  if (error) throw new Error(error.message);
}

export type CardStatus = 'Active' | 'Expired' | 'Suspended' | 'Pending Activation';
export function cardStatus(m: MemberRow): CardStatus {
  const s = (m.status || '').toLowerCase();
  if (s.includes('suspend')) return 'Suspended';
  if (s.includes('pending')) return 'Pending Activation';
  if (s.includes('expire') || (m.end_date && parseISO(m.end_date) < new Date())) return 'Expired';
  return 'Active';
}

// ---------- bookings & ledger ----------
export function normalizeStatus(raw: string, checkOut?: string): BookingStatus {
  const s = (raw || '').trim();
  let status: BookingStatus;
  if (s === 'Requested' || s === 'Pending' || s === '') status = 'Submitted';
  else status = s as BookingStatus;
  if (status === 'Confirmed' && checkOut && parseISO(checkOut) < parseISO(todayISO())) return 'Completed';
  return status;
}

export async function fetchBookings(memberId: string, all = false): Promise<Booking[]> {
  const q = all
    ? supabase.from('bookings').select('*').order('created_at', { ascending: false })
    : supabase.from('bookings').select('*').eq('member_id', memberId).order('created_at', { ascending: false });
  const { data } = await q;
  return ((data as Booking[] | null) || []).map((b) => ({ ...b, status: normalizeStatus(b.status, b.check_out) }));
}

export async function fetchLedger(memberId: string): Promise<LedgerRow[]> {
  const { data } = await supabase.from('entitlement_ledger').select('*').eq('member_id', memberId).order('created_at', { ascending: false });
  return (data as LedgerRow[] | null) || [];
}

export interface BookingDraft {
  destinationId: string;
  resortId: string;
  resortName: string;
  roomType: string;
  checkIn: string;
  checkOut: string;
  altDates: string;
  adults: number;
  children: number;
  guestNames: string;
  contactName: string;
  contactPhone: string;
  contactEmail: string;
  specialRequests: string;
  bookingFor: 'Self' | 'Family' | 'Guest';
  offerId?: string;
}

export async function submitBookingRequest(member: MemberRow, d: BookingDraft): Promise<{ reference: string; error?: string }> {
  const reference = refNo('MYH-BK');
  const notes = [
    d.specialRequests && `Requests: ${d.specialRequests}`,
    d.altDates && `Alternative dates: ${d.altDates}`,
    d.guestNames && `Guests: ${d.guestNames}`,
    `Booking for: ${d.bookingFor}`,
    `Contact: ${d.contactName} ${d.contactPhone} ${d.contactEmail}`,
    d.offerId && `Offer: ${d.offerId}`,
    'Submitted via My Holidayz app',
  ]
    .filter(Boolean)
    .join(' | ');
  const { error } = await supabase.from('bookings').insert({
    reference_number: reference,
    member_id: member.membership_id,
    member_name: member.name,
    member_email: member.email,
    member_phone: member.phone,
    resort_id: d.resortId,
    resort_name: d.resortName,
    resort_image: d.resortId,
    check_in: d.checkIn,
    check_out: d.checkOut,
    nights: nightsBetween(d.checkIn, d.checkOut),
    room_category: d.roomType,
    adults: d.adults,
    children: d.children,
    status: 'Requested',
    special_requests: notes,
  });
  return { reference, error: error?.message };
}

export async function updateBookingStatus(id: string, status: BookingStatus, extra: Partial<Booking> = {}) {
  return supabase.from('bookings').update({ status, ...extra }).eq('id', id);
}

/** Writes a ledger entry and the new balance. Throws on failure. `usedDelta` adjusts used_nights_this_year (bookings only). */
export async function addLedgerEntry(member: MemberRow, nights: number, type: string, description: string, referenceId = refNo('ADJ'), usedDelta = 0) {
  const next = Math.max(0, member.remaining_nights + nights);
  const patch: Partial<MemberRow> = { remaining_nights: next };
  if (usedDelta) patch.used_nights_this_year = Math.max(0, (member.used_nights_this_year || 0) + usedDelta);
  const { error: e1 } = await supabase.from('members').update(patch).eq('membership_id', member.membership_id);
  if (e1) throw new Error(e1.message);
  const { error: e2 } = await supabase.from('entitlement_ledger').insert({
    member_id: member.membership_id,
    type,
    nights,
    balance_after: next,
    reference_id: referenceId,
    description,
  });
  if (e2) throw new Error(e2.message);
  return next;
}

/**
 * Keeps the night balance in step with booking status changes made by staff:
 * deducts once when a booking is Confirmed, refunds once if a confirmed booking is Cancelled.
 * Idempotent – it checks the ledger for this booking reference first.
 */
export async function syncBookingEntitlement(b: Booking, newStatus: BookingStatus): Promise<string | null> {
  const { data, error } = await supabase.from('entitlement_ledger').select('nights').eq('member_id', b.member_id).eq('reference_id', b.reference_number);
  if (error) throw new Error(error.message);
  const net = ((data as { nights: number }[] | null) || []).reduce((s, r) => s + r.nights, 0); // < 0 means currently deducted
  const member = await findMemberById(b.member_id);
  if (!member) throw new Error(`Member ${b.member_id} not found`);
  if (newStatus === 'Confirmed' && net >= 0) {
    await addLedgerEntry(member, -b.nights, 'Booking Deduction', `${b.nights} night(s) at ${b.resort_name} (${b.check_in} – ${b.check_out})`, b.reference_number, b.nights);
    return `${b.nights} night(s) deducted from ${member.membership_id}`;
  }
  if ((newStatus === 'Cancelled' || newStatus === 'Rejected') && net < 0) {
    await addLedgerEntry(member, -net, 'Booking Refund', `Nights restored for cancelled booking at ${b.resort_name}`, b.reference_number, net);
    return `${-net} night(s) restored to ${member.membership_id}`;
  }
  return null;
}

export async function submitLead(fields: {
  name: string;
  phone: string;
  email: string;
  city?: string;
  plan: string;
  destination?: string;
  notes: string[];
}) {
  const enquiry = refNo('MYH-ENQ');
  const { error } = await supabase.from('leads').insert({
    enquiry_number: enquiry,
    name: fields.name,
    phone: fields.phone,
    email: fields.email || 'not-provided@myholidayz.in',
    city: fields.city || null,
    interested_plan: fields.plan,
    preferred_destination: fields.destination || null,
    source: 'My Holidayz Android App',
    notes: fields.notes,
  });
  return { enquiry, error: error?.message };
}

// ---------- entitlement summary ----------
export interface Entitlement {
  allocated: number;
  used: number;
  remaining: number;
  pending: number;
  expiring: number;
  validFrom: string;
  validTo: string;
  available: number;
}

export function entitlementSummary(m: MemberRow, bookings: Booking[]): Entitlement {
  const pending = bookings
    // requests whose check-in has passed no longer hold nights
    .filter((b) => b.member_id === m.membership_id && PENDING_STATUSES.includes(b.status) && b.check_in >= todayISO())
    .reduce((s, b) => s + (b.nights || 0), 0);
  // membership year runs from the start-date anniversary
  const start = m.start_date ? parseISO(m.start_date) : new Date();
  const now = new Date();
  const yearStart = new Date(now.getFullYear(), start.getMonth(), start.getDate());
  if (yearStart > now) yearStart.setFullYear(yearStart.getFullYear() - 1);
  const yearEnd = new Date(yearStart);
  yearEnd.setFullYear(yearEnd.getFullYear() + 1);
  yearEnd.setDate(yearEnd.getDate() - 1);
  const daysLeft = (yearEnd.getTime() - now.getTime()) / 86400000;
  const remaining = m.remaining_nights ?? 0;
  return {
    allocated: m.annual_nights ?? 0,
    used: m.used_nights_this_year ?? Math.max(0, (m.annual_nights ?? 0) - remaining),
    remaining,
    pending,
    available: Math.max(0, remaining - pending),
    expiring: daysLeft <= 90 ? Math.max(0, remaining - pending) : 0,
    validFrom: toISO(yearStart),
    validTo: toISO(yearEnd),
  };
}

// ---------- booking validation & charges (estimates; final values come from the reservation desk) ----------
export interface RuleCheck {
  label: string;
  ok: boolean;
  warn?: boolean;
  detail: string;
}

export const isPeak = (iso: string) => {
  const d = parseISO(iso);
  const m = d.getMonth() + 1;
  const day = d.getDate();
  return (m === 12 && day >= 20) || (m === 1 && day <= 5);
};

export function validateBooking(m: MemberRow | null, ent: Entitlement | null, d: { checkIn: string; checkOut: string; adults: number; children: number; maxAdults: number; maxChildren: number; international?: boolean }): RuleCheck[] {
  const nights = isValidISO(d.checkIn) && isValidISO(d.checkOut) ? nightsBetween(d.checkIn, d.checkOut) : 0;
  const lead = isValidISO(d.checkIn) ? nightsBetween(todayISO(), d.checkIn) : 0;
  const peak = isValidISO(d.checkIn) && isPeak(d.checkIn);
  const status = m ? cardStatus(m) : 'Expired';
  const checks: RuleCheck[] = [
    { label: 'Active membership', ok: !!m && status === 'Active', detail: m ? `Membership ${m.membership_id} is ${status}` : 'No membership linked to this account' },
    {
      label: 'Holiday entitlement',
      ok: !!ent && ent.available >= nights,
      warn: !!ent && ent.available < nights,
      detail: ent ? `${ent.available} night(s) available after pending requests; this stay needs ${nights}` : 'Entitlement unavailable',
    },
    { label: 'Minimum stay (2 nights)', ok: nights >= 2, detail: `${nights} night(s) selected` },
    { label: 'Maximum stay (7 nights)', ok: nights <= 7, detail: `${nights} night(s) selected` },
    {
      label: peak ? 'Advance booking (30 days – peak)' : 'Advance booking (15 days)',
      ok: lead >= (peak ? 30 : 15),
      warn: lead > 0 && lead < (peak ? 30 : 15),
      detail: `Check-in is ${lead} day(s) away${peak ? ' in peak season' : ''}`,
    },
    {
      label: 'Room occupancy',
      ok: d.adults <= d.maxAdults && d.children <= d.maxChildren,
      warn: d.adults > d.maxAdults || d.children > d.maxChildren,
      detail: `${d.adults} adult(s), ${d.children} child(ren); room allows ${d.maxAdults} + ${d.maxChildren} (extra beds chargeable)`,
    },
  ];
  if (d.international) {
    const intlOk = !!m && m.tier_color === 'purple';
    checks.splice(1, 0, { label: 'Plan eligibility (international)', ok: intlOk, detail: intlOk ? 'Your plan includes international resorts' : 'International resorts need a Purple membership – ask us about upgrading' });
  }
  const blackout = isValidISO(d.checkIn) && isValidISO(d.checkOut) && rangeIncludesNewYear(d.checkIn, d.checkOut);
  checks.push({ label: 'Blackout dates', ok: !blackout, warn: blackout, detail: blackout ? 'Stay includes 31 Dec / 1 Jan – limited availability' : 'No blackout dates in range' });
  return checks;
}

function rangeIncludesNewYear(a: string, b: string) {
  for (let cur = a; cur < b; cur = addDays(cur, 1)) {
    const d = parseISO(cur);
    if ((d.getMonth() === 11 && d.getDate() === 31) || (d.getMonth() === 0 && d.getDate() === 1)) return true;
  }
  return false;
}

export interface ChargeLine {
  label: string;
  amount: number;
}

export function estimateCharges(p: {
  nights: number;
  available: number;
  adults: number;
  children: number;
  maxAdults: number;
  maxChildren: number;
  upgradeFeePerNight: number;
  checkIn: string;
  bookingFor: 'Self' | 'Family' | 'Guest';
}): { lines: ChargeLine[]; total: number; nightsDeducted: number; paidNights: number } {
  const nightsDeducted = Math.min(p.nights, Math.max(0, p.available));
  const paidNights = p.nights - nightsDeducted;
  const extraPeople = Math.max(0, p.adults - p.maxAdults) + Math.max(0, p.children - p.maxChildren);
  const peakNights = p.checkIn && isValidISO(p.checkIn) ? Array.from({ length: p.nights }, (_, i) => addDays(p.checkIn, i)).filter(isPeak).length : 0;
  const lines: ChargeLine[] = [];
  if (paidNights > 0) lines.push({ label: `${paidNights} night(s) beyond entitlement @ ₹6,500`, amount: paidNights * 6500 });
  if (p.upgradeFeePerNight > 0) lines.push({ label: `Room upgrade ${p.nights} × ${inr(p.upgradeFeePerNight)}`, amount: p.upgradeFeePerNight * p.nights });
  if (extraPeople > 0) lines.push({ label: `Extra bed ${extraPeople} × ${p.nights} night(s) @ ₹1,500`, amount: extraPeople * p.nights * 1500 });
  if (peakNights > 0) lines.push({ label: `Peak season surcharge ${peakNights} × ₹1,000`, amount: peakNights * 1000 });
  if (p.bookingFor === 'Guest') lines.push({ label: 'Authorised guest fee', amount: 2500 });
  const total = lines.reduce((s, l) => s + l.amount, 0);
  return { lines, total, nightsDeducted, paidNights };
}

// ---------- weather (Open-Meteo, no key required) ----------
export async function fetchWeather(lat: number, lon: number): Promise<{ temp: number; code: number; max: number; min: number } | null> {
  try {
    const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min&forecast_days=1&timezone=auto`);
    if (!res.ok) return null;
    const j = await res.json();
    return { temp: j.current.temperature_2m, code: j.current.weather_code, max: j.daily.temperature_2m_max[0], min: j.daily.temperature_2m_min[0] };
  } catch {
    return null;
  }
}

export function weatherLabel(code: number): string {
  if (code === 0) return 'Clear sky';
  if (code <= 3) return 'Partly cloudy';
  if (code <= 48) return 'Foggy';
  if (code <= 67) return 'Rain';
  if (code <= 77) return 'Snow';
  if (code <= 82) return 'Showers';
  return 'Thunderstorm';
}

/** Rotating, opaque QR verification token. Contains no personal data; staff resolve it server-side via member_qr_tokens. */
export function makeQrToken(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
  let t = '';
  for (let i = 0; i < 24; i++) t += chars[Math.floor(Math.random() * chars.length)];
  return t;
}

export async function registerQrToken(memberId: string, token: string, ttlMinutes = 10) {
  try {
    await supabase.from('member_qr_tokens').insert({
      token,
      member_id: memberId,
      expires_at: new Date(Date.now() + ttlMinutes * 60000).toISOString(),
    });
  } catch {
    // table may not exist yet
  }
}

export interface VerifyQrResult {
  name: string;
  membership_id: string;
  plan_name: string;
  end_date: string;
  status: string;
}

/** Resolves a scanned "MYHZ-VERIFY:<token>" (or raw token) via the server-side verify_member_qr RPC. */
export async function verifyMemberQr(raw: string): Promise<VerifyQrResult | null> {
  const token = raw.trim().replace(/^MYHZ-VERIFY:/i, '').trim();
  if (!token) return null;
  const { data, error } = await supabase.rpc('verify_member_qr', { p_token: token });
  if (error) throw new Error(error.message);
  const row = Array.isArray(data) ? data[0] : data;
  return (row as VerifyQrResult | undefined) || null;
}

export interface RemotePaymentRow {
  id: string;
  memberKey: string;
  payload: Payment;
  updatedAt: string;
}

/** Fetches all app_payments rows across members for Admin Operations. */
export async function fetchAllPaymentsForAdmin(): Promise<RemotePaymentRow[]> {
  const { data, error } = await supabase
    .from('app_payments')
    .select('id, member_key, payload, updated_at')
    .order('updated_at', { ascending: false })
    .limit(100);
  if (error) throw new Error(error.message);
  return ((data as Array<{ id: string; member_key: string; payload: Payment; updated_at: string }> | null) || []).map((r) => ({
    id: r.id,
    memberKey: r.member_key,
    payload: r.payload,
    updatedAt: r.updated_at,
  }));
}

/** Creates or updates a member payment record in app_payments from Admin Operations. */
export async function adminSavePayment(memberKey: string, payment: Payment): Promise<void> {
  const now = new Date().toISOString();
  const payload: Payment = { ...payment, updatedAt: now };
  const { error } = await supabase.from('app_payments').upsert({
    id: payment.id,
    member_key: memberKey.trim().toUpperCase(),
    payload,
    updated_at: now,
  });
  if (error) throw new Error(error.message);
}

const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
function base64ToBytes(raw: string): Uint8Array {
  const clean = raw.replace(/[^A-Za-z0-9+/=]/g, '');
  const len = clean.length;
  const pad = clean.endsWith('==') ? 2 : clean.endsWith('=') ? 1 : 0;
  const out = new Uint8Array(Math.max(0, Math.floor((len * 3) / 4) - pad));
  let p = 0;
  for (let i = 0; i < len; i += 4) {
    const a = B64.indexOf(clean[i]);
    const b = B64.indexOf(clean[i + 1]);
    const c = B64.indexOf(clean[i + 2]);
    const d = B64.indexOf(clean[i + 3]);
    out[p++] = (a << 2) | (b >> 4);
    if (c >= 0 && clean[i + 2] !== '=') out[p++] = ((b & 15) << 4) | (c >> 2);
    if (d >= 0 && clean[i + 3] !== '=') out[p++] = ((c & 3) << 6) | d;
  }
  return out;
}

/** Uploads a local/data image URI to the `member-uploads` Supabase Storage bucket and returns its public URL. */
export async function uploadMemberImage(
  uri: string,
  folder: 'family' | 'tickets' | 'profiles',
  memberKey: string
): Promise<string> {
  if (!uri || uri.startsWith('http://') || uri.startsWith('https://')) return uri;
  const rawBase64 = uri.startsWith('data:')
    ? uri.split(',')[1] || ''
    : await FileSystem.readAsStringAsync(uri, { encoding: FileSystem.EncodingType.Base64 });
  if (!rawBase64) return uri;
  const bytes = base64ToBytes(rawBase64);
  const safeKey = (memberKey || 'guest').replace(/[^A-Za-z0-9_-]/g, '_');
  const path = `${folder}/${safeKey}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.jpg`;
  const { error } = await supabase.storage.from('member-uploads').upload(path, bytes, {
    contentType: 'image/jpeg',
    upsert: true,
  });
  if (error) throw new Error(error.message);
  return supabase.storage.from('member-uploads').getPublicUrl(path).data.publicUrl;
}

/** Best-effort wrapper around uploadMemberImage: falls back to original URI if offline or bucket not yet created. */
export async function uploadMemberImageBestEffort(
  uri: string,
  folder: 'family' | 'tickets' | 'profiles',
  memberKey: string
): Promise<string> {
  try {
    return await uploadMemberImage(uri, folder, memberKey);
  } catch {
    return uri;
  }
}

export interface RemoteTicketRow {
  id: string;
  memberKey: string;
  payload: SupportTicket;
  updatedAt: string;
}

/** Fetches all app_support_tickets rows across members for Admin Operations. */
export async function fetchAllTicketsForAdmin(): Promise<RemoteTicketRow[]> {
  const { data, error } = await supabase
    .from('app_support_tickets')
    .select('id, member_key, payload, updated_at')
    .order('updated_at', { ascending: false })
    .limit(100);
  if (error) throw new Error(error.message);
  return ((data as Array<{ id: string; member_key: string; payload: SupportTicket; updated_at: string }> | null) || []).map((r) => ({
    id: r.id,
    memberKey: r.member_key,
    payload: r.payload,
    updatedAt: r.updated_at,
  }));
}

/** Updates a support ticket reply or status in app_support_tickets from Admin Operations. */
export async function adminSaveTicket(memberKey: string, ticket: SupportTicket): Promise<void> {
  const now = new Date().toISOString();
  const { error } = await supabase.from('app_support_tickets').upsert({
    id: ticket.id,
    member_key: memberKey,
    payload: ticket,
    updated_at: now,
  });
  if (error) throw new Error(error.message);
}

export interface RemoteFamilyRow {
  id: string;
  memberKey: string;
  payload: FamilyMember;
  updatedAt: string;
}

/** Fetches all app_family_members rows across members for Admin Operations. */
export async function fetchAllFamilyForAdmin(): Promise<RemoteFamilyRow[]> {
  const { data, error } = await supabase
    .from('app_family_members')
    .select('id, member_key, payload, updated_at')
    .order('updated_at', { ascending: false })
    .limit(100);
  if (error) throw new Error(error.message);
  return ((data as Array<{ id: string; member_key: string; payload: FamilyMember; updated_at: string }> | null) || []).map((r) => ({
    id: r.id,
    memberKey: r.member_key,
    payload: r.payload,
    updatedAt: r.updated_at,
  }));
}

/** Approves or rejects a family member / co-applicant record in app_family_members from Admin Operations. */
export async function adminSaveFamilyMember(memberKey: string, fam: FamilyMember): Promise<void> {
  const now = new Date().toISOString();
  const { error } = await supabase.from('app_family_members').upsert({
    id: fam.id,
    member_key: memberKey,
    payload: fam,
    updated_at: now,
  });
  if (error) throw new Error(error.message);
}

/** Fires a best-effort transactional email via the `send-email` Supabase Edge Function. Never throws/blocks UI. */
export async function sendTransactionalEmail(opts: {
  to?: string;
  kind: 'booking-submitted' | 'booking-status' | 'membership-welcome';
  data: Record<string, unknown>;
}): Promise<void> {
  try {
    if (!opts.to || !isValidEmail(opts.to)) return;
    await supabase.functions.invoke('send-email', {
      body: {
        to: opts.to.trim().toLowerCase(),
        kind: opts.kind,
        data: opts.data,
      },
    });
  } catch {
    // Non-fatal: email Edge Function or SMTP secrets may be optional
  }
}

/** Resets a member's 6-digit login PIN after Email OTP verification via reset_member_pin RPC. */
export async function resetMemberPin(membershipId: string, email: string, newPin: string): Promise<boolean> {
  const cleanPin = digits(newPin);
  if (!/^\d{6}$/.test(cleanPin)) throw new Error('PIN must be exactly 6 digits.');
  const { data, error } = await supabase.rpc('reset_member_pin', {
    p_membership_id: membershipId.trim().toUpperCase(),
    p_email: email.trim().toLowerCase(),
    p_new_pin: cleanPin,
  });
  if (error) throw new Error(error.message);
  return !!data;
}

/** Fetches all member rows for Admin Member Management & Reports. */
export async function fetchAllMembersForAdmin(): Promise<MemberRow[]> {
  const { data, error } = await supabase
    .from('members')
    .select(MEMBER_COLS)
    .order('created_at', { ascending: false })
    .limit(250);
  if (error) throw new Error(error.message);
  return (data as unknown as MemberRow[]) || [];
}

/** Creates a new member from Admin Operations via admin_create_member RPC. */
export async function adminCreateMember(input: {
  name: string;
  email: string;
  phone: string;
  planId: string;
  planName: string;
  tierColor: 'red' | 'purple';
  pin?: string;
  annualNights?: number;
}): Promise<MemberRow> {
  const { data, error } = await supabase.rpc('admin_create_member', {
    p_name: input.name.trim(),
    p_email: input.email.trim().toLowerCase(),
    p_phone: input.phone.trim(),
    p_plan_id: input.planId,
    p_plan_name: input.planName,
    p_tier_color: input.tierColor,
    p_pin: input.pin && /^\d{6}$/.test(input.pin) ? input.pin : null,
    p_annual_nights: input.annualNights || 7,
  });
  if (error) throw new Error(error.message);
  const row = Array.isArray(data) ? data[0] : data;
  if (!row) throw new Error('Could not create member record.');
  return row as MemberRow;
}

/** Updates a member's status, plan, or expiry date via admin_update_member RPC. */
export async function adminUpdateMember(patch: {
  membershipId: string;
  status?: string;
  planId?: string;
  planName?: string;
  tierColor?: 'red' | 'purple';
  endDate?: string;
  annualNights?: number;
}): Promise<MemberRow | null> {
  const { data, error } = await supabase.rpc('admin_update_member', {
    p_membership_id: patch.membershipId.trim().toUpperCase(),
    p_status: patch.status || null,
    p_plan_id: patch.planId || null,
    p_plan_name: patch.planName || null,
    p_tier_color: patch.tierColor || null,
    p_end_date: patch.endDate || null,
    p_annual_nights: patch.annualNights || null,
  });
  if (error) throw new Error(error.message);
  const row = Array.isArray(data) ? data[0] : data;
  return (row as MemberRow) || null;
}

export type CmsTableName = 'app_cms_announcements' | 'app_cms_offers' | 'app_cms_destinations' | 'app_cms_resorts';

export interface CmsAnnouncement {
  id: string;
  title: string;
  body: string;
  hidden?: boolean;
}

export interface CmsOffer {
  id: string;
  title: string;
  type: 'Featured' | 'Seasonal' | 'Resort Discount' | 'Member Exclusive' | 'Partner' | 'Limited Period' | 'Special Occasion' | 'Referral';
  imageUrl?: string;
  description: string;
  categories: string;
  validFrom: string;
  validTo: string;
  terms: string[];
  redeem: string;
  destinationId?: string;
  hidden?: boolean;
}

export interface CmsDestination {
  id: string;
  name: string;
  country: string;
  state: string;
  scope: 'Domestic' | 'International';
  short: string;
  overview: string;
  bestTime: string;
  imageUrl?: string;
  memberOffer?: string;
  hidden?: boolean;
}

export interface CmsResort {
  id: string;
  name: string;
  destinationId: string;
  location: string;
  category: string;
  stars: number;
  short: string;
  overview: string;
  imageUrl?: string;
  eligiblePlans: string;
  hidden?: boolean;
}

/** Reads dynamic CMS records from Supabase. Returns empty array cleanly if tables aren't created yet. */
export async function fetchCmsItems<T extends { id: string }>(table: CmsTableName): Promise<T[]> {
  try {
    const { data, error } = await supabase.from(table).select('payload').order('updated_at', { ascending: false });
    if (error || !data) return [];
    return (data as Array<{ payload: T }>).map((r) => r.payload);
  } catch {
    return [];
  }
}

/** Saves or updates a dynamic CMS item in Supabase. */
export async function adminSaveCmsItem<T extends { id: string }>(table: CmsTableName, item: T): Promise<void> {
  const { error } = await supabase.from(table).upsert({
    id: item.id,
    payload: item,
    updated_at: new Date().toISOString(),
  });
  if (error) throw new Error(error.message);
}

/** Deletes a dynamic CMS item from Supabase. */
export async function adminDeleteCmsItem(table: CmsTableName, id: string): Promise<void> {
  const { error } = await supabase.from(table).delete().eq('id', id);
  if (error) throw new Error(error.message);
}
