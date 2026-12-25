import React, { useState, useEffect } from 'react';
import {
  supabase,
  SupabaseMemberRow
} from '../lib/supabase';
import {
  BookingRequest,
  EntitlementLedgerEntry,
  Resort,
  MemberUser
} from '../types';
import { COMPANY_CONTACT, INITIAL_RESORTS } from '../data/mockData';
import { AdminOperationsView } from './AdminOperationsView';
import {
  CreditCard,
  ShieldCheck,
  LogOut,
  Lock,
  UserCheck,
  Calendar,
  CheckCircle2,
  Sparkles,
  Mail,
  Award,
  KeyRound,
  History
} from 'lucide-react';

interface AppMemberExperienceProps {
  resorts?: Resort[];
  onBackToHome?: () => void;
}

export const AppMemberExperience: React.FC<AppMemberExperienceProps> = ({
  resorts = INITIAL_RESORTS,
  onBackToHome
}) => {
  const [loginMethod, setLoginMethod] = useState<'otp' | 'pin'>('otp');
  const [emailInput, setEmailInput] = useState('');
  const [otpSentTo, setOtpSentTo] = useState<string | null>(null);
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [otpInput, setOtpInput] = useState('');
  const [otpNotice, setOtpNotice] = useState<string | null>(null);

  const [membershipIdInput, setMembershipIdInput] = useState('');
  const [pinInput, setPinInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const [loggedInMember, setLoggedInMember] = useState<SupabaseMemberRow | null>(null);
  const [bookings, setBookings] = useState<BookingRequest[]>([]);
  const [ledger, setLedger] = useState<EntitlementLedgerEntry[]>([]);
  const [activeSubTab, setActiveSubTab] = useState<'card' | 'bookings' | 'ledger' | 'admin'>('card');

  // Booking request state inside member app
  const [selectedResortId, setSelectedResortId] = useState(resorts[0]?.id || '');
  const [checkIn, setCheckIn] = useState('2026-12-20');
  const [checkOut, setCheckOut] = useState('2026-12-23');
  const [specialRequests, setSpecialRequests] = useState('');
  const [bookingMsg, setBookingMsg] = useState<string | null>(null);

  // Load persisted session from localStorage
  useEffect(() => {
    const savedId = localStorage.getItem('myholiday_member_id');
    if (savedId) {
      fetchMemberAndData(savedId, true);
    }
  }, []);

  const fetchMemberAndData = async (mId: string, isRestore = false) => {
    const { data: memberData } = await supabase
      .from('members')
      .select('*')
      .eq('membership_id', mId)
      .single();

    // A saved ID is not proof of identity: staff must enter their PIN again after a reload.
    if (isRestore && memberData && memberData.role !== 'member') {
      localStorage.removeItem('myholiday_member_id');
      return;
    }

    if (memberData) {
      setLoggedInMember(memberData as SupabaseMemberRow);
      await loadBookingsAndLedger(memberData as SupabaseMemberRow);
    }
  };

  const loadBookingsAndLedger = async (m: SupabaseMemberRow) => {
    const bookingQuery = m.role === 'admin'
      ? supabase.from('bookings').select('*').order('created_at', { ascending: false })
      : supabase.from('bookings').select('*').eq('member_id', m.membership_id).order('created_at', { ascending: false });

    const { data: bkData } = await bookingQuery;
    if (bkData) {
      setBookings(
        bkData.map((b: any) => ({
          id: b.id,
          referenceNumber: b.reference_number,
          memberId: b.member_id,
          memberName: b.member_name,
          memberEmail: b.member_email,
          memberPhone: b.member_phone,
          resortId: b.resort_id,
          resortName: b.resort_name,
          resortLocation: 'Verified Partner Resort',
          resortImage: b.resort_image || '/assets/images/resort_coorg_plantation_1794462695704.jpg',
          checkIn: b.check_in,
          checkOut: b.check_out,
          nights: b.nights,
          roomCategory: b.room_category,
          guests: { adults: b.adults, children: b.children },
          status: b.status,
          voucherNumber: b.voucher_number,
          entitlementDeducted: b.nights,
          additionalChargesINR: 0,
          createdDate: b.created_at?.split('T')[0] || '',
          specialRequests: b.special_requests
        }))
      );
    }

    const { data: ldData } = await supabase
      .from('entitlement_ledger')
      .select('*')
      .eq('member_id', m.membership_id)
      .order('created_at', { ascending: false });

    if (ldData) {
      setLedger(
        ldData.map((l: any) => ({
          id: l.id,
          date: l.date,
          type: l.type,
          nights: l.nights,
          balanceAfter: l.balance_after,
          referenceId: l.reference_id,
          description: l.description
        }))
      );
    }
  };

  const handleSendEmailOtp = async () => {
    const clean = emailInput.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(clean)) {
      setAuthError('Please enter a valid registered email address.');
      return;
    }

    setAuthError(null);
    setOtpNotice(null);
    setIsSendingOtp(true);

    const { error } = await supabase.auth.signInWithOtp({
      email: clean,
      options: { shouldCreateUser: true }
    });

    setIsSendingOtp(false);

    if (error) {
      setAuthError(error.message || 'Could not send OTP email. Please try again.');
      return;
    }

    setOtpSentTo(clean);
    setOtpInput('');
    setOtpNotice(`6-digit OTP sent to ${clean}. Please check your inbox (and spam folder).`);
  };

  const handleOtpLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    const targetEmail = (otpSentTo || emailInput).trim().toLowerCase();
    const token = otpInput.trim();
    if (!otpSentTo) {
      setAuthError('Please tap "Send Email OTP" first.');
      return;
    }
    if (!/^\d{6}$/.test(token)) {
      setAuthError('Please enter the 6-digit OTP from your email.');
      return;
    }

    setIsLoggingIn(true);

    const { error: verifyErr } = await supabase.auth.verifyOtp({
      email: targetEmail,
      token,
      type: 'email'
    });

    if (verifyErr) {
      setIsLoggingIn(false);
      setAuthError(
        /expired|invalid|token/i.test(verifyErr.message)
          ? 'Invalid or expired OTP. Please check the code or resend a new OTP.'
          : verifyErr.message
      );
      return;
    }

    const cleanPattern = targetEmail.replace(/[%_]/g, '');
    const { data: matchedRows, error: memberErr } = await supabase
      .from('members')
      .select('*')
      .ilike('email', cleanPattern)
      .eq('role', 'member')
      .limit(1);

    setIsLoggingIn(false);

    if (memberErr) {
      setAuthError('Could not load membership record. Please try again.');
      return;
    }

    const matched = (matchedRows as SupabaseMemberRow[] | null)?.[0];
    if (!matched) {
      setAuthError(
        `Email verified, but no active membership is linked to ${targetEmail}. Contact support or sign in with Membership ID & PIN.`
      );
      return;
    }

    localStorage.setItem('myholiday_member_id', matched.membership_id);
    setLoggedInMember(matched);
    setActiveSubTab('card');
    await loadBookingsAndLedger(matched);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setIsLoggingIn(true);

    const { data, error } = await supabase
      .from('members')
      .select('*')
      .eq('membership_id', membershipIdInput.trim().toUpperCase())
      .eq('pin', pinInput.trim())
      .single();

    setIsLoggingIn(false);

    if (error || !data) {
      setAuthError('Invalid Membership ID or PIN.');
      return;
    }

    const m = data as SupabaseMemberRow;
    localStorage.setItem('myholiday_member_id', m.membership_id);
    setLoggedInMember(m);
    if (m.role === 'admin') {
      setActiveSubTab('admin');
    } else {
      setActiveSubTab('card');
    }
    await loadBookingsAndLedger(m);
  };

  const handleLogout = () => {
    void supabase.auth.signOut().catch(() => {});
    localStorage.removeItem('myholiday_member_id');
    setLoggedInMember(null);
    setBookings([]);
    setLedger([]);
    setMembershipIdInput('');
    setPinInput('');
    setEmailInput('');
    setOtpSentTo(null);
    setOtpInput('');
    setOtpNotice(null);
  };

  const handleCreateMemberBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loggedInMember) return;
    const resort = resorts.find((r) => r.id === selectedResortId) || resorts[0];
    const start = new Date(checkIn);
    const end = new Date(checkOut);
    const nights = Math.max(1, Math.min(7, Math.round((end.getTime() - start.getTime()) / 86400000)));
    const refNo = `MYH-BK-${Math.floor(1000 + Math.random() * 9000)}`;

    const { error } = await supabase.from('bookings').insert({
      reference_number: refNo,
      member_id: loggedInMember.membership_id,
      member_name: loggedInMember.name,
      member_email: loggedInMember.email,
      member_phone: loggedInMember.phone,
      resort_id: resort.id,
      resort_name: resort.name,
      resort_image: resort.coverImage,
      check_in: checkIn,
      check_out: checkOut,
      nights,
      room_category: resort.roomTypes[0]?.name || 'Deluxe Room',
      adults: 2,
      children: 1,
      status: 'Requested',
      special_requests: specialRequests || 'Requested via MyHoliday Android App'
    });

    if (!error) {
      setBookingMsg(`Booking request ${refNo} submitted to Bengaluru Reservation Desk!`);
      setSpecialRequests('');
      await loadBookingsAndLedger(loggedInMember);
      setTimeout(() => setBookingMsg(null), 5000);
    }
  };

  // Admin handlers synced to Supabase
  const handleAdminConfirm = async (bookingId: string, voucherNumber: string) => {
    await supabase
      .from('bookings')
      .update({ status: 'Confirmed', voucher_number: voucherNumber })
      .eq('id', bookingId);
    if (loggedInMember) await loadBookingsAndLedger(loggedInMember);
  };

  const handleAdminReject = async (bookingId: string) => {
    await supabase
      .from('bookings')
      .update({ status: 'Cancelled' })
      .eq('id', bookingId);
    if (loggedInMember) await loadBookingsAndLedger(loggedInMember);
  };

  const handleAdminAdjustNights = async (nights: number, reason: string) => {
    if (!loggedInMember) return;
    const newRemaining = Math.max(0, loggedInMember.remaining_nights + nights);
    await supabase
      .from('members')
      .update({ remaining_nights: newRemaining })
      .eq('membership_id', loggedInMember.membership_id);

    await supabase.from('entitlement_ledger').insert({
      member_id: loggedInMember.membership_id,
      type: 'Admin Adjustment',
      nights,
      balance_after: newRemaining,
      reference_id: `ADJ-${Math.floor(100 + Math.random() * 900)}`,
      description: reason
    });

    await fetchMemberAndData(loggedInMember.membership_id);
  };

  if (!loggedInMember) {
    return (
      <div className="min-h-[80vh] bg-[#F8FAF8] py-12 px-4 flex items-center justify-center">
        <div className="w-full max-w-md bg-white rounded-3xl border border-emerald-200 shadow-xl overflow-hidden">
          <div className="p-6 bg-gradient-to-r from-[#0F172A] via-[#14532D] to-[#15803D] text-white text-center space-y-2">
            <div className="inline-block bg-white px-3 py-1.5 rounded-lg mb-1">
              <img src={COMPANY_CONTACT.logoPath} alt="MyHoliday" className="h-7 w-auto object-contain" />
            </div>
            <h2 className="text-xl font-extrabold">Member & Admin Login</h2>
            <p className="text-xs text-emerald-100">
              Sign in with Email OTP or Membership ID & PIN.
            </p>
          </div>

          <div className="p-6 space-y-4 text-xs">
            {/* Login Method Tabs */}
            <div className="grid grid-cols-2 gap-1.5 p-1 bg-neutral-100 rounded-xl">
              <button
                type="button"
                onClick={() => {
                  setLoginMethod('otp');
                  setAuthError(null);
                }}
                className={`py-2 rounded-lg font-bold transition-colors cursor-pointer ${
                  loginMethod === 'otp'
                    ? 'bg-[#15803D] text-white shadow-xs'
                    : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                Email OTP
              </button>
              <button
                type="button"
                onClick={() => {
                  setLoginMethod('pin');
                  setAuthError(null);
                }}
                className={`py-2 rounded-lg font-bold transition-colors cursor-pointer ${
                  loginMethod === 'pin'
                    ? 'bg-[#15803D] text-white shadow-xs'
                    : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                Member ID & PIN
              </button>
            </div>

            {authError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 font-medium">
                {authError}
              </div>
            )}

            {loginMethod === 'otp' ? (
              <form onSubmit={handleOtpLogin} className="space-y-4">
                <div>
                  <label className="block text-[11px] font-bold text-neutral-700 uppercase mb-1 flex items-center gap-1">
                    <Mail className="w-3.5 h-3.5 text-[#15803D]" />
                    Registered Email *
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="email"
                      required
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      placeholder="you@example.com"
                      className="flex-1 bg-neutral-50 border border-neutral-300 rounded-xl p-3 text-neutral-900 focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                    />
                    <button
                      type="button"
                      disabled={isSendingOtp}
                      onClick={() => void handleSendEmailOtp()}
                      className="px-3.5 py-2 bg-emerald-50 hover:bg-emerald-100 disabled:opacity-60 text-[#15803D] border border-emerald-300 font-bold rounded-xl whitespace-nowrap cursor-pointer"
                    >
                      {isSendingOtp ? 'Sending...' : otpSentTo ? 'Resend OTP' : 'Send Email OTP'}
                    </button>
                  </div>
                </div>

                {otpNotice && (
                  <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-[#15803D] font-bold flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>{otpNotice}</span>
                  </div>
                )}

                <div>
                  <label className="block text-[11px] font-bold text-neutral-700 uppercase mb-1 flex items-center gap-1">
                    <KeyRound className="w-3.5 h-3.5 text-[#15803D]" />
                    6-Digit Email OTP
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    inputMode="numeric"
                    value={otpInput}
                    onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="Enter 6-digit OTP"
                    className="w-full bg-neutral-50 border border-neutral-300 rounded-xl p-3 text-neutral-900 font-mono text-center tracking-[0.4em] text-base font-bold focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isLoggingIn || !otpSentTo}
                  className="w-full py-3.5 bg-[#15803D] hover:bg-[#166534] disabled:opacity-60 text-white font-bold rounded-xl shadow-md transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Lock className="w-4 h-4" />
                  <span>{isLoggingIn ? 'Verifying OTP...' : 'Verify OTP & Sign In'}</span>
                </button>

              </form>
            ) : (
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-[11px] font-bold text-neutral-700 uppercase mb-1 flex items-center gap-1">
                    <CreditCard className="w-3.5 h-3.5 text-[#15803D]" />
                    Membership ID
                  </label>
                  <input
                    type="text"
                    required
                    value={membershipIdInput}
                    onChange={(e) => setMembershipIdInput(e.target.value)}
                    placeholder="MYH-XXX-0000"
                    className="w-full bg-neutral-50 border border-neutral-300 rounded-xl p-3 text-neutral-900 font-mono uppercase focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-neutral-700 uppercase mb-1 flex items-center gap-1">
                    <KeyRound className="w-3.5 h-3.5 text-[#15803D]" />
                    Member PIN
                  </label>
                  <input
                    type="password"
                    required
                    value={pinInput}
                    onChange={(e) => setPinInput(e.target.value)}
                    placeholder="••••"
                    className="w-full bg-neutral-50 border border-neutral-300 rounded-xl p-3 text-neutral-900 font-mono focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isLoggingIn}
                  className="w-full py-3.5 bg-[#15803D] hover:bg-[#166534] text-white font-bold rounded-xl shadow-md transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Lock className="w-4 h-4" />
                  <span>{isLoggingIn ? 'Verifying...' : 'Sign In to Member Account'}</span>
                </button>

              </form>
            )}

            {onBackToHome && (
              <button
                type="button"
                onClick={onBackToHome}
                className="w-full text-center text-neutral-500 hover:text-neutral-800 font-semibold pt-2 cursor-pointer"
              >
                ← Back to Explore Holidays
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  const isRedTier = loggedInMember.tier_color === 'red';
  const cardGradient = isRedTier
    ? 'from-[#991B1B] via-[#DC2626] to-[#450A0A]'
    : 'from-[#4C1D95] via-[#7C3AED] to-[#1E1B4B]';

  const mappedMemberForAdmin: MemberUser = {
    id: loggedInMember.id,
    membershipId: loggedInMember.membership_id,
    name: loggedInMember.name,
    email: loggedInMember.email,
    phone: loggedInMember.phone,
    planId: loggedInMember.plan_id,
    planName: loggedInMember.plan_name,
    status: 'Active',
    startDate: loggedInMember.start_date,
    expiryDate: loggedInMember.end_date,
    annualNights: loggedInMember.annual_nights,
    usedNightsThisYear: loggedInMember.used_nights_this_year,
    remainingNights: loggedInMember.remaining_nights,
    loyaltyLevel: 'Gold',
    loyaltyPoints: 1200,
    walletBalanceINR: 0,
    familyMembers: []
  };

  return (
    <div className="min-h-screen bg-[#F8FAF8] py-8 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Logged-in Top Bar */}
        <div className="bg-white rounded-2xl border border-neutral-200 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-[#15803D] text-white flex items-center justify-center font-extrabold text-sm">
              {loggedInMember.name.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-extrabold text-neutral-900">
                  Welcome, {loggedInMember.name}
                </h2>
                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-100 text-[#15803D]">
                  {loggedInMember.role === 'admin' ? 'Admin Desk' : loggedInMember.status}
                </span>
              </div>
              <div className="text-xs text-neutral-500 font-mono">
                ID: {loggedInMember.membership_id} · {loggedInMember.plan_name}
              </div>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="px-4 py-2 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 text-xs font-bold flex items-center gap-1.5 self-start sm:self-center cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          <button
            onClick={() => setActiveSubTab('card')}
            className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
              activeSubTab === 'card' ? 'bg-[#15803D] text-white shadow-xs' : 'bg-white text-neutral-700 border border-neutral-200'
            }`}
          >
            <CreditCard className="w-4 h-4" />
            <span>Digital Member Card</span>
          </button>
          <button
            onClick={() => setActiveSubTab('bookings')}
            className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
              activeSubTab === 'bookings' ? 'bg-[#15803D] text-white shadow-xs' : 'bg-white text-neutral-700 border border-neutral-200'
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>My Bookings ({bookings.length})</span>
          </button>
          <button
            onClick={() => setActiveSubTab('ledger')}
            className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
              activeSubTab === 'ledger' ? 'bg-[#15803D] text-white shadow-xs' : 'bg-white text-neutral-700 border border-neutral-200'
            }`}
          >
            <History className="w-4 h-4" />
            <span>Nights Ledger</span>
          </button>
          {loggedInMember.role === 'admin' && (
            <button
              onClick={() => setActiveSubTab('admin')}
              className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                activeSubTab === 'admin' ? 'bg-[#0F172A] text-white shadow-xs' : 'bg-amber-100 text-amber-900 border border-amber-300'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Admin Operations</span>
            </button>
          )}
        </div>

        {/* TAB 1: DIGITAL MEMBER CARD */}
        {activeSubTab === 'card' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-6">
              {/* Luxury Member Card */}
              <div className={`relative rounded-3xl bg-gradient-to-br ${cardGradient} text-white p-6 sm:p-8 shadow-2xl overflow-hidden border border-white/20`}>
                <div className="absolute -right-10 -top-10 w-44 h-44 rounded-full bg-white/10 blur-xl" />
                <div className="relative z-10 space-y-6">
                  <div className="flex items-center justify-between">
                    <div className="bg-white px-2.5 py-1 rounded-lg">
                      <img src={COMPANY_CONTACT.logoPath} alt="MyHoliday" className="h-6 w-auto object-contain" />
                    </div>
                    <span className="text-[11px] font-extrabold uppercase tracking-widest px-3 py-1 rounded-full bg-white/20 border border-white/30">
                      {isRedTier ? 'RED PRIVILEGE' : 'PURPLE ELITE'}
                    </span>
                  </div>

                  <div>
                    <div className="text-[10px] uppercase tracking-widest text-white/70">Membership Number</div>
                    <div className="text-xl sm:text-2xl font-black font-mono tracking-wider mt-0.5">
                      {loggedInMember.membership_id}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 pt-2">
                    <div>
                      <div className="text-[10px] uppercase tracking-wider text-white/70">Cardholder Name</div>
                      <div className="text-sm sm:text-base font-bold mt-0.5">{loggedInMember.name}</div>
                    </div>
                    <div>
                      <div className="text-[10px] uppercase tracking-wider text-white/70">Plan Tier</div>
                      <div className="text-xs sm:text-sm font-bold mt-0.5">{loggedInMember.plan_name}</div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-white/20 flex items-center justify-between text-xs">
                    <div>
                      <span className="text-white/70 block text-[10px] uppercase">Valid Thru</span>
                      <span className="font-mono font-bold">{loggedInMember.end_date}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-white/70 block text-[10px] uppercase">Available Nights</span>
                      <span className="font-extrabold text-base text-[#4ade80]">
                        {loggedInMember.remaining_nights} / {loggedInMember.annual_nights} Nights
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Stats & Request Stay */}
            <div className="lg:col-span-6 bg-white rounded-2xl border border-neutral-200 p-6 space-y-4 shadow-xs">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#15803D]">
                <Sparkles className="w-4 h-4" />
                <span>Request Member Holiday Stay</span>
              </div>

              {bookingMsg && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
                  {bookingMsg}
                </div>
              )}

              <form onSubmit={handleCreateMemberBooking} className="space-y-3 text-xs">
                <div>
                  <label className="block font-bold text-neutral-700 mb-1">Select Partner Resort</label>
                  <select
                    value={selectedResortId}
                    onChange={(e) => setSelectedResortId(e.target.value)}
                    className="w-full bg-neutral-50 border border-neutral-300 rounded-lg p-2.5 text-neutral-800"
                  >
                    {resorts.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name} ({r.city})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-neutral-700 mb-1">Check-In</label>
                    <input
                      type="date"
                      value={checkIn}
                      onChange={(e) => setCheckIn(e.target.value)}
                      className="w-full bg-neutral-50 border border-neutral-300 rounded-lg p-2.5"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-neutral-700 mb-1">Check-Out</label>
                    <input
                      type="date"
                      value={checkOut}
                      onChange={(e) => setCheckOut(e.target.value)}
                      className="w-full bg-neutral-50 border border-neutral-300 rounded-lg p-2.5"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-neutral-700 mb-1">Special Requests</label>
                  <input
                    type="text"
                    value={specialRequests}
                    onChange={(e) => setSpecialRequests(e.target.value)}
                    placeholder="e.g. Honeymoon decor, ground floor room..."
                    className="w-full bg-neutral-50 border border-neutral-300 rounded-lg p-2.5"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-[#15803D] hover:bg-[#166534] text-white font-bold rounded-xl transition-colors cursor-pointer"
                >
                  Submit Member Booking Request
                </button>
              </form>
            </div>
          </div>
        )}

        {/* TAB 2: MY BOOKINGS */}
        {activeSubTab === 'bookings' && (
          <div className="space-y-3">
            {bookings.length === 0 ? (
              <div className="bg-white p-8 rounded-2xl border border-neutral-200 text-center text-xs text-neutral-500">
                No bookings found yet. Submit a stay request from the Digital Member Card tab!
              </div>
            ) : (
              bookings.map((b) => (
                <div key={b.id} className="bg-white p-4 rounded-2xl border border-neutral-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-[#15803D]">{b.referenceNumber}</span>
                      <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                        {b.status}
                      </span>
                      {b.voucherNumber && (
                        <span className="font-mono font-bold text-amber-700">Voucher: #{b.voucherNumber}</span>
                      )}
                    </div>
                    <div className="font-bold text-sm text-neutral-900">{b.resortName}</div>
                    <div className="text-neutral-500">
                      {b.checkIn} to {b.checkOut} · {b.nights} Nights · {b.roomCategory}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB 3: NIGHTS LEDGER */}
        {activeSubTab === 'ledger' && (
          <div className="bg-white rounded-2xl border border-neutral-200 overflow-hidden">
            <div className="divide-y divide-neutral-200 text-xs">
              {ledger.map((item) => (
                <div key={item.id} className="p-4 flex items-center justify-between gap-4">
                  <div>
                    <div className="font-bold text-neutral-900">{item.type}</div>
                    <div className="text-neutral-500">{item.description}</div>
                    <div className="text-[11px] text-neutral-400 font-mono mt-0.5">{item.date} · Ref: {item.referenceId}</div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className={`font-extrabold text-sm ${item.nights >= 0 ? 'text-[#15803D]' : 'text-amber-700'}`}>
                      {item.nights > 0 ? `+${item.nights}` : item.nights} Nights
                    </div>
                    <div className="text-[11px] text-neutral-500">Balance: {item.balanceAfter}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: ADMIN OPERATIONS */}
        {activeSubTab === 'admin' && loggedInMember.role === 'admin' && (
          <AdminOperationsView
            bookings={bookings}
            member={mappedMemberForAdmin}
            resorts={resorts}
            onConfirmBooking={handleAdminConfirm}
            onRejectBooking={handleAdminReject}
            onAdminAdjustNights={handleAdminAdjustNights}
          />
        )}
      </div>
    </div>
  );
};
