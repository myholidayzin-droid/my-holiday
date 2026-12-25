import React, { useEffect, useRef, useState } from 'react';
import { Alert, FlatList, Image, Modal, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useApp } from '../state/AppContext';
import { C, S } from '../theme';
import { LOGO, SUPPORT } from '../data/catalog';
import { Badge, Button, Card, Checkbox, ChipRow, Field, KV, Notice, Screen, statusTone } from '../components/ui';
import { MemberRow } from '../lib/supabase';
import { Profile } from '../lib/types';
import {
  cardStatus,
  digits,
  findMemberByEmail,
  findMemberById,
  findMemberByPhone,
  fmtDate,
  isValidDOB,
  isValidEmail,
  last10,
  loginWithPin,
  maskEmail,
  maskPhone,
  resetMemberPin,
  sendEmailOtp,
  submitLead,
  updateMember,
  verifyEmailOtp,
} from '../lib/api';
import { getLocal, migrateMemberData, refNo, removeLocal, setLocal, uid } from '../lib/store';

export const COUNTRIES = [
  { code: '+91', name: 'India', len: 10 },
  { code: '+971', name: 'United Arab Emirates', len: 9 },
  { code: '+1', name: 'USA / Canada', len: 10 },
  { code: '+44', name: 'United Kingdom', len: 10 },
  { code: '+65', name: 'Singapore', len: 8 },
  { code: '+61', name: 'Australia', len: 9 },
  { code: '+974', name: 'Qatar', len: 8 },
  { code: '+966', name: 'Saudi Arabia', len: 9 },
];

export const emptyProfile = (): Profile => ({
  name: '',
  countryCode: '+91',
  phone: '',
  email: '',
  emailVerified: false,
  dob: '',
  gender: '',
  address: '',
  city: '',
  state: '',
  pin: '',
});

/** Builds the app profile for a member, keeping any personal details saved on this device. */
export async function profileForMember(m: MemberRow): Promise<Profile> {
  const saved = await getLocal<Profile | null>(`profile:${m.membership_id}`, null);
  return { ...emptyProfile(), ...saved, name: m.name, phone: last10(m.phone), email: m.email };
}

export function CountryPicker({ value, onChange }: { value: string; onChange: (c: string) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <TouchableOpacity onPress={() => setOpen(true)} style={{ borderWidth: 1, borderColor: C.inputBorder, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 11, backgroundColor: '#F9FAFB' }} accessibilityLabel="Select country code">
        <Text style={{ fontSize: 14, fontWeight: '800', color: C.text }}>{value} ▾</Text>
      </TouchableOpacity>
      <Modal visible={open} transparent animationType="slide" onRequestClose={() => setOpen(false)}>
        <TouchableOpacity activeOpacity={1} onPress={() => setOpen(false)} style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' }}>
          <View style={{ backgroundColor: C.white, borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 16, maxHeight: '70%' }}>
            <Text style={[S.h2, { marginBottom: 8 }]}>Select country code</Text>
            <FlatList
              data={COUNTRIES}
              keyExtractor={(c) => c.code}
              renderItem={({ item }) => (
                <TouchableOpacity
                  onPress={() => {
                    onChange(item.code);
                    setOpen(false);
                  }}
                  style={[S.between, { paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: C.border }]}
                >
                  <Text style={S.h3}>{item.name}</Text>
                  <Text style={[S.h3, { color: item.code === value ? C.primary : C.sub }]}>{item.code}</Text>
                </TouchableOpacity>
              )}
            />
          </View>
        </TouchableOpacity>
      </Modal>
    </>
  );
}

const phoneError = (cc: string, phone: string) => {
  const len = COUNTRIES.find((c) => c.code === cc)?.len || 10;
  const d = digits(phone);
  if (cc === '+91' && !/^[6-9]\d{9}$/.test(d)) return 'Enter a valid 10-digit Indian mobile number';
  if (d.length < len - 1 || d.length > len + 1) return `Enter a valid mobile number for ${cc}`;
  return null;
};

function Brand({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <View style={{ alignItems: 'center', gap: 8, marginBottom: 6 }}>
      <Image source={LOGO} style={{ width: 170, height: 52 }} resizeMode="contain" />
      <Text style={[S.h1, { textAlign: 'center' }]}>{title}</Text>
      <Text style={[S.body, { textAlign: 'center' }]}>{subtitle}</Text>
    </View>
  );
}

// ---------------------------------------------------------------- Login
export function LoginScreen() {
  const { navigate, t } = useApp();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);

  const go = () => {
    if (!isValidEmail(email)) return setError('Enter a valid email address');
    navigate('Otp', { purpose: 'login', channel: 'email', email: email.trim().toLowerCase() });
  };

  return (
    <Screen back={null}>
      <Brand title="Welcome to My Holidayz" subtitle="Login with your registered email address or Membership ID & PIN to manage your membership and holidays." />
      <Card style={{ gap: 12 }}>
        <Field label="REGISTERED EMAIL ADDRESS" value={email} onChangeText={(v) => { setEmail(v); setError(null); }} placeholder="you@example.com" keyboardType="email-address" autoCapitalize="none" autoComplete="email" />
        {error ? <Text style={{ color: C.accent, fontSize: 12, fontWeight: '600' }}>{error}</Text> : null}
        <Button title={`${t('continue')} – send Email OTP`} onPress={go} />
        <Button title="Login with Membership ID & PIN" variant="outline" onPress={() => navigate('PinLogin')} />
      </Card>

      <Card style={{ gap: 2, paddingVertical: 6 }}>
        <LinkRow text="I already have a membership – activate app access" onPress={() => navigate('VerifyMember')} />
        <LinkRow text="New to My Holidayz? Register as a new member" onPress={() => navigate('Register')} />
        <LinkRow text="Forgot account / account recovery" onPress={() => navigate('Recovery')} />
        <LinkRow text="Contact support" onPress={() => navigate('Support')} />
      </Card>
      <LegalLinks />
    </Screen>
  );
}

function LinkRow({ text, onPress }: { text: string; onPress: () => void }) {
  return (
    <TouchableOpacity onPress={onPress} style={[S.between, { paddingVertical: 12 }]}>
      <Text style={[S.body, { color: C.text, fontWeight: '700', flex: 1 }]}>{text}</Text>
      <Text style={{ color: '#9CA3AF', fontSize: 20 }}>›</Text>
    </TouchableOpacity>
  );
}

export function LegalLinks() {
  const { navigate } = useApp();
  return (
    <Text style={[S.small, { textAlign: 'center' }]}>
      By continuing you agree to our{' '}
      <Text style={S.link} onPress={() => navigate('Legal', { doc: 'terms' })}>
        Terms & Conditions
      </Text>{' '}
      and{' '}
      <Text style={S.link} onPress={() => navigate('Legal', { doc: 'privacy' })}>
        Privacy Policy
      </Text>
      .
    </Text>
  );
}

// ---------------------------------------------------------------- OTP
const OTP_TTL = 5 * 60; // seconds an OTP stays valid
const RESEND_AFTER = 30;
const MAX_ATTEMPTS = 5;

/**
 * Real Email OTP verification backed by Supabase Auth (signInWithOtp + verifyOtp).
 */
export function OtpScreen({ params }: { params?: any }) {
  const app = useApp();
  const { goBack, navigate, signIn, member, profile, popToRoot, saveProfile, setMember, saveRequest, notify, memberKey } = app;
  const p = params || {};
  const targetEmail = String(p.email || '').trim().toLowerCase();
  const [code, setCode] = useState('');
  const [sentAt, setSentAt] = useState<number | null>(null);
  const [sending, setSending] = useState(true);
  const [now, setNow] = useState(Date.now());
  const [attempts, setAttempts] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const inputRef = useRef<React.ComponentRef<typeof TextInput>>(null);

  const sendOtp = async () => {
    if (!isValidEmail(targetEmail)) {
      setSending(false);
      setError('A valid email address is required to send an OTP.');
      return;
    }
    setSending(true);
    setCode('');
    setAttempts(0);
    setError(null);
    try {
      await sendEmailOtp(targetEmail);
      setSentAt(Date.now());
    } catch (e: any) {
      setError(e?.message || 'Could not send verification email. Please try again.');
    } finally {
      setSending(false);
    }
  };

  useEffect(() => {
    void sendOtp();
    const iv = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(iv);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const elapsed = sentAt ? Math.floor((now - sentAt) / 1000) : 0;
  const resendIn = sentAt ? Math.max(0, RESEND_AFTER - elapsed) : 0;
  const expiresIn = sentAt ? Math.max(0, OTP_TTL - elapsed) : 0;

  const verify = async () => {
    if (sending) return;
    if (!sentAt) return setError('Tap Resend OTP to send a verification code first.');
    if (code.length < 6 || code.length > 8) return setError('Enter the verification code (6–8 digits) sent to your email');
    if (attempts >= MAX_ATTEMPTS) return setError('Too many incorrect attempts. Please request a new OTP.');
    setBusy(true);
    setError(null);
    try {
      await verifyEmailOtp(targetEmail, code);
      await onVerified();
    } catch (e: any) {
      const msg = String(e?.message || '');
      if (/expired|invalid|token/i.test(msg)) {
        const nextAttempts = attempts + 1;
        setAttempts(nextAttempts);
        setError(`Invalid or expired OTP. ${Math.max(0, MAX_ATTEMPTS - nextAttempts)} attempt(s) left.`);
      } else {
        Alert.alert('Verification failed', msg || 'Please check your internet connection and try again.');
      }
    } finally {
      setBusy(false);
    }
  };

  const onVerified = async () => {
    const purpose: string = p.purpose || 'login';
    if (purpose === 'register') {
      const reg: Profile = { ...p.registration, email: targetEmail, emailVerified: true };
      const { error } = await submitLead({
        name: reg.name,
        phone: `${reg.countryCode} ${reg.phone}`,
        email: reg.email,
        city: reg.city,
        plan: 'New member registration (app)',
        notes: [`DOB: ${reg.dob}`, `Address: ${reg.address}, ${reg.city}, ${reg.state} ${reg.pin}`, `Gender: ${reg.gender || 'Not specified'}`, 'Email verified via OTP', 'Accepted T&C and Privacy Policy'],
      });
      if (error) throw new Error(`We couldn't submit your registration (${error}). Please try again.`);
      await setLocal(`prospect:${reg.phone}`, reg);
      await setLocal(`prospect-email:${reg.email.toLowerCase()}`, reg.phone);
      await signIn(reg, null);
      return;
    }
    if (purpose === 'verify-member') {
      const m = await findMemberById(p.membershipId);
      if (!m || m.role !== 'member') throw new Error('Membership not found');
      const prof = { ...(await profileForMember(m)), emailVerified: true };
      await setLocal(`profile:${m.membership_id}`, prof);
      // a prospect linking their membership keeps their tickets, wishlist, family etc.
      if (profile && !member) await migrateMemberData(memberKey, m.membership_id);
      await signIn(prof, m);
      notify({ category: 'Membership', title: 'App access activated', body: `Membership ${m.membership_id} is now linked to this app.` });
      return;
    }
    if (purpose === 'change-mobile') {
      const newPhone = `${p.countryCode} ${p.phone}`;
      if (member) {
        const number = refNo('MYH-REQ');
        saveRequest({
          id: uid(),
          number,
          kind: 'Profile Change',
          details: `Mobile: ${member.phone} -> ${newPhone}`,
          status: 'Submitted',
          createdAt: new Date().toISOString(),
          changes: { countryCode: p.countryCode, phone: p.phone },
        });
        notify({
          category: 'Membership',
          title: 'Mobile change submitted for approval',
          body: `Request ${number} (${newPhone}) is awaiting Admin approval.`,
          route: { name: 'EditProfile' },
        });
        popToRoot();
        Alert.alert('Submitted for Admin approval', `Your mobile change to ${newPhone} (${number}) has been sent to Admin for approval.`);
        return;
      }
      if (profile) {
        const next = { ...profile, phone: p.phone, countryCode: p.countryCode };
        // prospects are keyed by phone: move their saved profile and data to the new number
        await migrateMemberData(memberKey, `P-${last10(p.phone)}`);
        await removeLocal(`prospect:${profile.phone}`);
        await setLocal(`prospect:${p.phone}`, next);
        if (next.email) await setLocal(`prospect-email:${next.email.toLowerCase()}`, p.phone);
        await saveProfile(next);
      }
      saveRequest({ id: uid(), number: refNo('MYH-REQ'), kind: 'Mobile Change', details: `Registered mobile changed to ${newPhone} after email OTP verification`, status: 'Completed', createdAt: new Date().toISOString() });
      notify({ category: 'Membership', title: 'Mobile number updated', body: `Your registered mobile number is now ${newPhone}.` });
      popToRoot();
      Alert.alert('Mobile number updated', `Your registered mobile number is now ${newPhone}.`);
      return;
    }
    // login
    const m = await findMemberByEmail(targetEmail);
    if (m) {
      const prof = { ...(await profileForMember(m)), emailVerified: true };
      await setLocal(`profile:${m.membership_id}`, prof);
      await signIn(prof, m);
      return;
    }
    const prospectPhone = await getLocal<string | null>(`prospect-email:${targetEmail}`, null);
    if (prospectPhone) {
      const prospect = await getLocal<Profile | null>(`prospect:${prospectPhone}`, null);
      if (prospect) {
        const verifiedProspect = { ...prospect, emailVerified: true };
        await setLocal(`prospect:${prospectPhone}`, verifiedProspect);
        await signIn(verifiedProspect, null);
        return;
      }
    }
    setNotFound(true);
  };

  if (notFound)
    return (
      <Screen title="No account found">
        <Card style={{ gap: 10 }}>
          <Text style={S.h2}>We couldn’t find an account for {targetEmail}</Text>
          <Text style={S.body}>If you purchased a My Holidayz membership with a different email, verify it with your membership ID. Otherwise, register as a new member.</Text>
          <Button title="I have a membership – verify it" onPress={() => navigate('VerifyMember')} />
          <Button title="Register as a new member" variant="secondary" onPress={() => navigate('Register', { email: targetEmail })} />
          <Button title="Change email" variant="outline" onPress={goBack} />
        </Card>
      </Screen>
    );

  return (
    <Screen title="Email verification">
      <Text style={S.h1}>Enter verification code</Text>
      <Text style={S.body}>
        {sending ? 'Sending a verification code to ' : 'We sent a verification code to '}
        <Text style={{ fontWeight: '800', color: C.text }}>{targetEmail}</Text>.{' '}
        <Text style={S.link} onPress={goBack}>
          Change
        </Text>
      </Text>
      <Notice text="Check your email inbox (and spam/junk folder) for the verification code." />

      <TextInput
        ref={inputRef}
        value={code}
        onChangeText={(v) => { setCode(digits(v).slice(0, 8)); setError(null); }}
        placeholder="Enter 6–8 digit OTP"
        placeholderTextColor="#9CA3AF"
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        maxLength={8}
        autoFocus
        style={{
          backgroundColor: C.white,
          borderWidth: 1.5,
          borderColor: error ? C.accent : C.inputBorder,
          borderRadius: 14,
          paddingHorizontal: 16,
          paddingVertical: 14,
          fontSize: 24,
          fontWeight: '900',
          color: C.ink,
          textAlign: 'center',
          letterSpacing: 6,
          marginVertical: 6,
        }}
      />
      {error ? <Text style={{ color: C.accent, fontWeight: '700', fontSize: 12 }}>{error}</Text> : null}
      <View style={S.between}>
        <Text style={S.small}>
          {sending ? 'Sending code…' : !sentAt ? 'Code not sent yet' : expiresIn > 0 ? `Code expires in ${Math.floor(expiresIn / 60)}:${`${expiresIn % 60}`.padStart(2, '0')}` : 'Code expired'}
        </Text>
        <TouchableOpacity disabled={sending || resendIn > 0} onPress={() => void sendOtp()}>
          <Text style={[S.link, (sending || resendIn > 0) && { color: C.muted }]}>{resendIn > 0 ? `Resend OTP in ${resendIn}s` : 'Resend OTP'}</Text>
        </TouchableOpacity>
      </View>
      <Button title="Verify & continue" onPress={verify} loading={busy || sending} />
    </Screen>
  );
}

// ---------------------------------------------------------------- Registration
export function RegisterScreen({ params }: { params?: any }) {
  const { navigate } = useApp();
  const [f, setF] = useState<Profile>({ ...emptyProfile(), phone: params?.phone || '', countryCode: params?.countryCode || '+91', email: params?.email || '' });
  const [terms, setTerms] = useState(false);
  const [privacy, setPrivacy] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [checking, setChecking] = useState(false);
  const set = (k: keyof Profile) => (v: string) => setF((x) => ({ ...x, [k]: v }));

  const submit = async () => {
    const e: Record<string, string> = {};
    if (f.name.trim().length < 3) e.name = 'Enter your full name';
    const pe = phoneError(f.countryCode, f.phone);
    if (pe) e.phone = pe;
    if (!isValidEmail(f.email)) e.email = 'Enter a valid email address';
    if (!isValidDOB(f.dob)) e.dob = 'Enter a valid past date (YYYY-MM-DD)';
    if (!f.address.trim()) e.address = 'Enter your address';
    if (!f.city.trim()) e.city = 'Enter your city';
    if (!f.state.trim()) e.state = 'Enter your state';
    if (f.countryCode === '+91' && !/^\d{6}$/.test(f.pin)) e.pin = 'Enter a 6-digit PIN code';
    if (!terms || !privacy) e.consent = 'Please accept the Terms & Conditions and Privacy Policy';
    setErrors(e);
    if (Object.keys(e).length) return;

    const cleanPhone = digits(f.phone);
    const cleanEmail = f.email.trim().toLowerCase();
    setChecking(true);
    try {
      const existingByPhone = await findMemberByPhone(cleanPhone);
      if (existingByPhone) {
        const status = cardStatus(existingByPhone);
        if (status === 'Active') {
          Alert.alert(
            'Active membership found',
            `You already have an active membership (${existingByPhone.membership_id}) with this mobile number. Please log in or link your existing membership instead.`,
            [
              { text: 'Link membership', onPress: () => navigate('VerifyMember', { phone: cleanPhone }) },
              { text: 'Sign in with PIN', onPress: () => navigate('PinLogin') },
              { text: 'OK' },
            ]
          );
          return;
        }
      }
      const existingByEmail = await findMemberByEmail(cleanEmail);
      if (existingByEmail && cardStatus(existingByEmail) === 'Active') {
        Alert.alert(
          'Active membership found',
          `An active membership (${existingByEmail.membership_id}) is already registered with this email address. Please sign in instead.`,
          [
            { text: 'Log in', onPress: () => navigate('Login') },
            { text: 'OK' },
          ]
        );
        return;
      }
    } catch {
      // Allow proceeding if offline lookup fails
    } finally {
      setChecking(false);
    }

    navigate('Otp', {
      purpose: 'register',
      channel: 'email',
      email: cleanEmail,
      registration: { ...f, phone: cleanPhone, name: f.name.trim(), email: cleanEmail },
    });
  };

  return (
    <Screen title="New member registration">
      <Text style={S.body}>Create your My Holidayz account. We’ll send a verification OTP to your email address.</Text>
      <Card style={{ gap: 12 }}>
        <Field label="FULL NAME *" value={f.name} onChangeText={set('name')} autoComplete="name" error={errors.name} />
        <View style={{ gap: 6 }}>
          <Text style={S.label}>MOBILE NUMBER *</Text>
          <View style={S.row}>
            <CountryPicker value={f.countryCode} onChange={set('countryCode')} />
            <View style={{ flex: 1 }}>
              <Field value={f.phone} onChangeText={set('phone')} keyboardType="phone-pad" placeholder="98XXXXXXXX" />
            </View>
          </View>
          {errors.phone ? <Text style={{ color: C.accent, fontSize: 11 }}>{errors.phone}</Text> : null}
        </View>
        <Field label="EMAIL ADDRESS *" value={f.email} onChangeText={set('email')} keyboardType="email-address" autoCapitalize="none" error={errors.email} />
        <Field label="DATE OF BIRTH * (YYYY-MM-DD)" value={f.dob} onChangeText={set('dob')} placeholder="1990-05-21" keyboardType="numbers-and-punctuation" error={errors.dob} />
        <View style={{ gap: 6 }}>
          <Text style={S.label}>GENDER (OPTIONAL)</Text>
          <ChipRow options={['Female', 'Male', 'Other', 'Prefer not to say']} value={f.gender} onChange={set('gender')} />
        </View>
        <Field label="ADDRESS *" value={f.address} onChangeText={set('address')} error={errors.address} />
        <View style={S.row}>
          <View style={{ flex: 1 }}>
            <Field label="CITY *" value={f.city} onChangeText={set('city')} error={errors.city} />
          </View>
          <View style={{ flex: 1 }}>
            <Field label="STATE *" value={f.state} onChangeText={set('state')} error={errors.state} />
          </View>
        </View>
        <Field label="PIN CODE *" value={f.pin} onChangeText={set('pin')} keyboardType="number-pad" maxLength={6} error={errors.pin} />
        <Checkbox
          checked={terms}
          onChange={setTerms}
          label={
            <Text style={S.body}>
              I accept the{' '}
              <Text style={S.link} onPress={() => navigate('Legal', { doc: 'terms' })}>
                Terms & Conditions
              </Text>
            </Text>
          }
        />
        <Checkbox
          checked={privacy}
          onChange={setPrivacy}
          label={
            <Text style={S.body}>
              I accept the{' '}
              <Text style={S.link} onPress={() => navigate('Legal', { doc: 'privacy' })}>
                Privacy Policy
              </Text>
            </Text>
          }
        />
        {errors.consent ? <Text style={{ color: C.accent, fontSize: 12 }}>{errors.consent}</Text> : null}
        <Button title="Verify email & register" loading={checking} onPress={() => void submit()} />
      </Card>
    </Screen>
  );
}

// ---------------------------------------------------------------- Existing member verification / link membership
export function VerifyMemberScreen({ params }: { params?: any }) {
  const { navigate, phase } = useApp();
  const [phone, setPhone] = useState<string>(params?.phone || '');
  const [mid, setMid] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [found, setFound] = useState<MemberRow | null>(null);

  const check = async () => {
    setError(null);
    if (last10(phone).length !== 10) return setError('Enter your registered 10-digit mobile number');
    if (mid.trim().length < 6) return setError('Enter your membership ID (e.g. MYH-XXX-0000)');
    setBusy(true);
    try {
      const m = await findMemberById(mid);
      // staff accounts can only sign in with ID + PIN
      if (!m || m.role !== 'member' || last10(m.phone) !== last10(phone)) {
        setError('These details don’t match our membership records. Check your membership ID and registered mobile number, or contact support.');
        return;
      }
      setFound(m);
    } catch {
      setError('Could not reach the server. Check your internet connection.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen title={phase === 'app' ? 'Link your membership' : 'Existing member verification'}>
      <Text style={S.body}>Already purchased a My Holidayz membership? Verify your details to link it to the app. We match your membership ID and registered mobile number with our customer records.</Text>
      {!found ? (
        <Card style={{ gap: 12 }}>
          <Field label="REGISTERED MOBILE NUMBER" value={phone} onChangeText={setPhone} keyboardType="phone-pad" placeholder="98XXXXXXXX" />
          <Field label="MEMBERSHIP ID" value={mid} onChangeText={setMid} autoCapitalize="characters" placeholder="MYH-XXX-0000" />
          {error ? <Notice tone="red" text={error} /> : null}
          <Button title="Verify membership" onPress={check} loading={busy} />
          <Button title="Contact support" variant="ghost" onPress={() => navigate('Support')} />
        </Card>
      ) : (
        <Card style={{ gap: 8 }}>
          <View style={S.between}>
            <Text style={S.h2}>Membership found</Text>
            <Badge text={cardStatus(found)} tone={statusTone(cardStatus(found))} />
          </View>
          <KV k="Member name" v={found.name} />
          <KV k="Membership ID" v={found.membership_id} />
          <KV k="Plan" v={found.plan_name} />
          <KV k="Valid from" v={fmtDate(found.start_date)} />
          <KV k="Valid until" v={fmtDate(found.end_date)} />
          <KV k="Registered mobile" v={maskPhone(found.phone)} />
          <KV k="Registered email" v={isValidEmail(found.email) ? maskEmail(found.email) : 'Not on file'} />
          <Notice text={isValidEmail(found.email) ? 'We’ll send an OTP to your registered email address to activate app access.' : 'No valid email is linked to this membership. Please contact support or sign in with Membership ID & PIN.'} />
          <Button
            title="Activate app access"
            onPress={() => {
              if (!isValidEmail(found.email)) {
                Alert.alert('Email required', 'No valid email address is registered for this membership. Please contact support to update your email or sign in using Membership ID & PIN.');
                return;
              }
              navigate('Otp', {
                purpose: 'verify-member',
                channel: 'email',
                email: found.email.trim().toLowerCase(),
                membershipId: found.membership_id,
              });
            }}
          />
          <Button title="Not me" variant="outline" onPress={() => setFound(null)} />
        </Card>
      )}
    </Screen>
  );
}

// ---------------------------------------------------------------- Membership ID + PIN
export function PinLoginScreen() {
  const { signIn, navigate } = useApp();
  const [mid, setMid] = useState('');
  const [pin, setPin] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const go = async () => {
    setBusy(true);
    setError(null);
    try {
      const m = await loginWithPin(mid, pin);
      if (!m) return setError('Invalid membership ID or PIN.');
      await signIn(await profileForMember(m), m);
    } catch {
      setError('Could not reach the server. Check your internet connection.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen title="Membership ID & PIN">
      <Card style={{ gap: 12 }}>
        <Field label="MEMBERSHIP ID" value={mid} onChangeText={setMid} autoCapitalize="characters" placeholder="MYH-XXX-0000" />
        <Field label="PIN" value={pin} onChangeText={setPin} secureTextEntry keyboardType="number-pad" maxLength={6} />
        {error ? <Notice tone="red" text={error} /> : null}
        <Button title="Sign in" onPress={go} loading={busy} />
        <Button title="Forgot PIN? Reset via Email OTP" variant="ghost" onPress={() => navigate('ResetPin', { membershipId: mid.trim().toUpperCase() })} />
      </Card>
    </Screen>
  );
}

// ---------------------------------------------------------------- Forgot / Reset PIN via Email OTP
export function ResetPinScreen({ params }: { params?: any }) {
  const { member, signIn, goBack } = useApp();
  const [mid, setMid] = useState<string>(params?.membershipId || member?.membership_id || '');
  const [found, setFound] = useState<MemberRow | null>(null);
  const [code, setCode] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sendCode = async () => {
    setError(null);
    if (mid.trim().length < 6) return setError('Enter your Membership ID (e.g. MYH-XXX-0000).');
    setBusy(true);
    try {
      const m = await findMemberById(mid);
      if (!m) return setError('Membership ID not found.');
      if (!isValidEmail(m.email)) return setError('No valid registered email is on file for this account. Please contact support.');
      await sendEmailOtp(m.email.trim().toLowerCase());
      setFound(m);
      Alert.alert('OTP sent', `We sent a verification code to ${maskEmail(m.email)}.`);
    } catch (e: any) {
      setError(e?.message || 'Could not send Email OTP.');
    } finally {
      setBusy(false);
    }
  };

  const verifyAndReset = async () => {
    setError(null);
    if (!found) return;
    const cleanCode = digits(code);
    const cleanPin = digits(newPin);
    if (cleanCode.length < 6 || cleanCode.length > 8) return setError('Enter the 6–8 digit Email OTP.');
    if (!/^\d{6}$/.test(cleanPin)) return setError('Choose a 6-digit new PIN.');
    if (cleanPin !== digits(confirmPin)) return setError('PINs do not match.');
    setBusy(true);
    try {
      await verifyEmailOtp(found.email.trim().toLowerCase(), cleanCode);
      const ok = await resetMemberPin(found.membership_id, found.email, cleanPin);
      if (!ok) throw new Error('Could not update PIN for this membership.');
      Alert.alert('PIN updated', 'Your 6-digit login PIN has been reset.');
      if (member) {
        goBack();
      } else {
        await signIn(await profileForMember(found), found);
      }
    } catch (e: any) {
      setError(e?.message || 'Invalid OTP or reset failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen title="Reset login PIN">
      {!found ? (
        <Card style={{ gap: 12 }}>
          <Text style={S.body}>Enter your Membership ID. We will send a verification OTP to your registered email address.</Text>
          <Field label="MEMBERSHIP ID" value={mid} onChangeText={setMid} autoCapitalize="characters" placeholder="MYH-XXX-0000" />
          {error ? <Notice tone="red" text={error} /> : null}
          <Button title="Send Email OTP" loading={busy} onPress={() => void sendCode()} />
        </Card>
      ) : (
        <Card style={{ gap: 12 }}>
          <Notice text={`Enter the OTP sent to ${maskEmail(found.email)} and choose a new 6-digit PIN.`} />
          <Field label="EMAIL OTP" value={code} onChangeText={(v) => setCode(digits(v).slice(0, 8))} keyboardType="number-pad" maxLength={8} placeholder="6–8 digit code" />
          <Field label="NEW 6-DIGIT PIN" value={newPin} onChangeText={(v) => setNewPin(digits(v).slice(0, 6))} secureTextEntry keyboardType="number-pad" maxLength={6} />
          <Field label="CONFIRM NEW PIN" value={confirmPin} onChangeText={(v) => setConfirmPin(digits(v).slice(0, 6))} secureTextEntry keyboardType="number-pad" maxLength={6} />
          {error ? <Notice tone="red" text={error} /> : null}
          <Button title="Verify OTP & Reset PIN" loading={busy} onPress={() => void verifyAndReset()} />
          <Button title="Change Membership ID" variant="outline" onPress={() => { setFound(null); setError(null); }} />
        </Card>
      )}
    </Screen>
  );
}

// ---------------------------------------------------------------- Account recovery
export function RecoveryScreen() {
  const { navigate } = useApp();
  const [mode, setMode] = useState('Forgot membership ID');
  const [phone, setPhone] = useState('');
  const [mid, setMid] = useState('');
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [result, setResult] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const findId = async () => {
    if (last10(phone).length !== 10) return Alert.alert('Mobile number', 'Enter your registered 10-digit mobile number.');
    setBusy(true);
    try {
      const m = await findMemberByPhone(phone);
      setResult(
        m
          ? `A membership is registered to this number: ${m.membership_id.slice(0, -2)}XX (${m.plan_name}). Log in with this mobile number using OTP.`
          : 'No membership is registered to this mobile number. If you changed your number, use “Changed my mobile number”.'
      );
    } catch {
      setResult('Could not reach the server. Check your internet connection and try again.');
    } finally {
      setBusy(false);
    }
  };

  const changedNumber = async () => {
    if (!name.trim() || mid.trim().length < 6 || last10(phone).length !== 10) return Alert.alert('Missing details', 'Enter your name, membership ID and new mobile number.');
    setBusy(true);
    try {
      const { enquiry, error } = await submitLead({
        name: name.trim(),
        phone,
        email: email.trim(),
        plan: 'Account recovery – mobile number change',
        notes: [`Membership ID: ${mid.trim().toUpperCase()}`, `New mobile: ${phone}`, `Email on record: ${email.trim()}`],
      });
      setResult(error ? `We couldn’t submit your request (${error}). Please call ${SUPPORT.phoneLabel}.` : `Recovery request ${enquiry} submitted. Our team will verify your identity and update your registered number within 2 working days.`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen title="Account recovery">
      <ChipRow options={['Forgot membership ID', 'Changed my mobile number']} value={mode} onChange={(v) => { setMode(v); setResult(null); }} />
      <Card style={{ gap: 12 }}>
        {mode === 'Forgot membership ID' ? (
          <>
            <Field label="REGISTERED MOBILE NUMBER" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
            <Button title="Find my membership" onPress={findId} loading={busy} />
          </>
        ) : (
          <>
            <Field label="FULL NAME" value={name} onChangeText={setName} />
            <Field label="MEMBERSHIP ID" value={mid} onChangeText={setMid} autoCapitalize="characters" />
            <Field label="EMAIL ON RECORD" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
            <Field label="NEW MOBILE NUMBER" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
            <Button title="Submit recovery request" onPress={changedNumber} loading={busy} />
          </>
        )}
        {result ? <Notice tone="green" text={result} /> : null}
      </Card>
      <Button title="Contact support" variant="outline" onPress={() => navigate('Support')} />
    </Screen>
  );
}
