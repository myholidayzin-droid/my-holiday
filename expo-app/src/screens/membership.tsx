import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Animated, Image, ImageBackground, Linking, Modal, Share, Text, TouchableOpacity, View } from 'react-native';
import { useApp } from '../state/AppContext';
import { C, S, tierOf } from '../theme';
import { Badge, Bullet, Button, Card, Checkbox, ChipRow, Empty, Field, ICONS, KV, ListRow, Notice, Progress, Screen, Section, Stat, statusTone } from '../components/ui';
import { QRCode } from '../components/QRCode';
import { CARD_BACK_PURPLE, CARD_BACK_RED, CARD_BG, ENTITLEMENT_RULES, LOGO, LOGO_WHITE, SUPPORT } from '../data/catalog';
import { EXPO_PLANS, ExpoMembershipPlan } from '../data/appData';
import { cardStatus, digits, findMemberByEmail, findMemberByPhone, fmtDate, inr, isValidEmail, last10, makeQrToken, maskPhone, parseISO, registerQrToken, submitLead, todayISO, toISO } from '../lib/api';
import { downloadMembershipCardPdf, downloadMembershipDocumentPdf, MembershipDocKind } from '../lib/pdf';
import { formatRazorpayError, purchaseMembershipPlan } from '../lib/razorpay';
import { FamilyMember, ServiceRequest } from '../lib/types';
import { getLocal, migrateMemberData, refNo, setLocal, uid } from '../lib/store';
import { MemberRow } from '../lib/supabase';

// ---------- helpers ----------
export function planFor(m: MemberRow | null): ExpoMembershipPlan | null {
  if (!m) return null;
  const exact = EXPO_PLANS.find((p) => p.name.toLowerCase() === (m.plan_name || '').toLowerCase());
  if (exact) return exact;
  const ten = /10/.test(m.plan_name || m.plan_id || '') ? '10' : '5';
  return EXPO_PLANS.find((p) => p.tierColor === m.tier_color && p.id.endsWith(ten)) || EXPO_PLANS.find((p) => p.tierColor === m.tier_color) || null;
}

const priceNum = (s: string) => Number((s || '').replace(/[^\d]/g, '')) || 0;

const initials = (name: string) =>
  (name || '?')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');

function yearsBetween(a?: string, b?: string) {
  if (!a || !b) return '—';
  const y = (parseISO(b).getTime() - parseISO(a).getTime()) / (365.25 * 86400000);
  return `${Math.round(y)} years`;
}

function PlanCatalogCards() {
  const { navigate } = useApp();
  return (
    <>
      {EXPO_PLANS.map((p) => (
        <Card key={p.id} style={{ borderLeftWidth: 5, borderLeftColor: tierOf(p.tierColor).bg }}>
          <Text style={S.h3}>{p.name}</Text>
          <Text style={S.small}>
            {p.tenure} · {p.coverage}
          </Text>
          <Text style={[S.h2, { marginTop: 4 }]}>{p.price}</Text>
          <Text style={[S.small, { color: C.primary, fontWeight: '700' }]}>{p.amc}</Text>
          {p.highlights.map((h) => (
            <Bullet key={h} icon="✓" text={h} />
          ))}
          <View style={[S.row, { marginTop: 8 }]}>
            <Button title="Buy & activate now" small style={{ flex: 2 }} onPress={() => navigate('BuyMembership', { planId: p.id })} />
            <Button title="Enquire" variant="secondary" small style={{ flex: 1 }} onPress={() => navigate('Support')} />
          </View>
        </Card>
      ))}
    </>
  );
}

function NoMember() {
  const { navigate, t } = useApp();
  return (
    <View style={{ gap: 12 }}>
      <Empty icon={ICONS.card} title={t('noMembership')} body="Already a My Holidayz member? Link your membership to see your digital card, entitlements and bookings. Or join instantly below." action="Link existing membership" onAction={() => navigate('LinkMembership')} />
      <Section title="Membership plans">
        <PlanCatalogCards />
      </Section>
    </View>
  );
}

export function MembershipPlansScreen(_: { params?: any }) {
  const { navigate, member } = useApp();
  return (
    <Screen title="Membership plans" subtitle="Choose a plan & activate online">
      <Notice text="Purchase any plan via Razorpay to receive an instant active Membership ID, Digital Card, 7 annual holiday nights, and official PDF documents." />
      <PlanCatalogCards />
      {!member ? <Button title="Already a member? Link existing ID" variant="outline" onPress={() => navigate('LinkMembership')} /> : null}
    </Screen>
  );
}

export function BuyMembershipScreen({ params }: { params?: any }) {
  const { profile, member, signIn, notify, replace, navigate } = useApp();
  const initialPlan = EXPO_PLANS.find((p) => p.id === params?.planId) || EXPO_PLANS[2];
  const [selectedId, setSelectedId] = useState(initialPlan.id);
  const plan = EXPO_PLANS.find((p) => p.id === selectedId) || initialPlan;

  const [name, setName] = useState(profile?.name || '');
  const [email, setEmail] = useState(profile?.email || '');
  const [phone, setPhone] = useState(profile?.phone ? last10(profile.phone) : '');
  const [pin, setPin] = useState('');
  const [coApplicant, setCoApplicant] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [paying, setPaying] = useState(false);
  const [requestingCall, setRequestingCall] = useState(false);

  const amount = priceNum(plan.price);

  const payAndActivate = async () => {
    const e: Record<string, string> = {};
    if (name.trim().length < 3) e.name = 'Enter your full name';
    if (!isValidEmail(email)) e.email = 'Enter a valid email address';
    const cleanPhone = last10(phone);
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) e.phone = 'Enter a valid 10-digit mobile number';
    const cleanPin = digits(pin);
    if (!/^\d{6}$/.test(cleanPin)) e.pin = 'Choose a 6-digit login PIN';
    if (!agreed) e.agreed = 'Please accept the Membership Agreement & Terms';
    setErrors(e);
    if (Object.keys(e).length) return;

    const cleanEmail = email.trim().toLowerCase();
    const formattedPhone = `${profile?.countryCode || '+91'} ${cleanPhone}`;
    const oldKey = member?.membership_id || `P-${last10(profile?.phone || '') || profile?.email || cleanEmail}`;

    setPaying(true);
    try {
      const existingByPhone = await findMemberByPhone(cleanPhone);
      if (existingByPhone && cardStatus(existingByPhone) === 'Active') {
        Alert.alert(
          'Membership already active',
          `You already have an active membership (${existingByPhone.membership_id}) registered with this mobile number. Please log in or link your existing membership instead.`,
          [
            { text: 'Link membership', onPress: () => navigate('LinkMembership', { phone: cleanPhone }) },
            { text: 'OK' },
          ]
        );
        return;
      }
      const existingByEmail = await findMemberByEmail(cleanEmail);
      if (existingByEmail && cardStatus(existingByEmail) === 'Active') {
        Alert.alert(
          'Membership already active',
          `An active membership (${existingByEmail.membership_id}) is already registered with this email address. Please log in or link it instead.`,
          [
            { text: 'Link membership', onPress: () => navigate('LinkMembership', { phone: cleanPhone }) },
            { text: 'OK' },
          ]
        );
        return;
      }

      const { member: newMember, payment } = await purchaseMembershipPlan({
        planId: plan.id,
        planName: plan.name,
        priceINR: amount,
        applicant: {
          name: name.trim(),
          email: cleanEmail,
          phone: formattedPhone,
          pin: cleanPin,
        },
      });

      const nextProfile = {
        name: newMember.name,
        countryCode: profile?.countryCode || '+91',
        phone: cleanPhone,
        email: cleanEmail,
        emailVerified: true,
        dob: profile?.dob || '',
        gender: profile?.gender || 'Prefer not to say',
        address: profile?.address || '',
        city: profile?.city || '',
        state: profile?.state || '',
        pin: profile?.pin || '',
        photoUri: profile?.photoUri,
      };

      await migrateMemberData(oldKey, newMember.membership_id);
      await setLocal(`profile:${newMember.membership_id}`, nextProfile);

      const existingPayments = await getLocal<typeof payment[]>(`${newMember.membership_id}:payments`, []);
      await setLocal(`${newMember.membership_id}:payments`, [payment, ...existingPayments.filter((x) => x.id !== payment.id)]);

      const famList: FamilyMember[] = [
        {
          id: `primary-${newMember.membership_id}`,
          name: newMember.name,
          relation: 'Self',
          dob: nextProfile.dob,
          phone: formattedPhone,
          kind: 'Primary',
          status: 'Approved',
          createdAt: new Date().toISOString(),
        },
      ];
      if (coApplicant.trim().length >= 2) {
        famList.push({
          id: uid(),
          name: coApplicant.trim(),
          relation: 'Spouse',
          dob: '',
          phone: '',
          kind: 'Co-applicant',
          status: 'Approved',
          createdAt: new Date().toISOString(),
        });
      }
      await setLocal(`${newMember.membership_id}:family`, famList);

      await signIn(nextProfile, newMember);
      notify({
        category: 'Membership',
        title: `Welcome! ${newMember.membership_id} activated`,
        body: `Your ${newMember.plan_name} is now active with ${newMember.annual_nights} holiday nights.`,
        route: { name: 'MembershipCard' },
      });
      replace('MembershipActivated', { pin: cleanPin });
    } catch (err: any) {
      const { cancelled, message } = formatRazorpayError(err);
      if (!cancelled) {
        Alert.alert('Checkout failed', message);
      }
    } finally {
      setPaying(false);
    }
  };

  const requestCallback = async () => {
    if (name.trim().length < 2 || last10(phone).length < 10) {
      return Alert.alert('Contact details needed', 'Enter your name and 10-digit mobile number to request a payment callback.');
    }
    setRequestingCall(true);
    try {
      const { enquiry, error } = await submitLead({
        name: name.trim(),
        phone: last10(phone),
        email: email.trim() || 'not-provided@myholidayz.in',
        city: profile?.city,
        plan: plan.name,
        notes: [`Requested bank/RTGS or advisor-assisted checkout for ${plan.name} (${plan.price})`],
      });
      if (error) Alert.alert('Could not submit', error);
      else Alert.alert('Advisor will call you', `Enquiry ${enquiry} recorded. Our team will assist you with NEFT/RTGS or split payment options for ${plan.name}.`);
    } finally {
      setRequestingCall(false);
    }
  };

  return (
    <Screen title="Buy membership" subtitle={plan.name}>
      <Text style={S.label}>SELECT PLAN</Text>
      <ChipRow options={EXPO_PLANS.map((p) => p.name)} value={plan.name} onChange={(v) => { const found = EXPO_PLANS.find((x) => x.name === v); if (found) setSelectedId(found.id); }} />

      <Card style={{ borderLeftWidth: 5, borderLeftColor: tierOf(plan.tierColor).bg }}>
        <View style={S.between}>
          <Text style={S.h2}>{plan.name}</Text>
          <Badge text={plan.tierColor.toUpperCase()} tone={plan.tierColor === 'purple' ? 'blue' : 'red'} />
        </View>
        <KV k="Tenure & nights" v={plan.tenure} />
        <KV k="Coverage" v={plan.coverage} />
        <KV k="Annual maintenance" v={`${plan.amc} (from Year 2)`} />
        <View style={S.divider} />
        <KV k="Total payable now" v={plan.price} bold />
      </Card>

      <Card style={{ gap: 10 }}>
        <Text style={S.h3}>Applicant details</Text>
        <Field label="FULL NAME *" value={name} onChangeText={setName} error={errors.name} />
        <Field label="EMAIL ADDRESS *" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" error={errors.email} />
        <Field label="MOBILE NUMBER *" value={phone} onChangeText={setPhone} keyboardType="phone-pad" placeholder="98XXXXXXXX" error={errors.phone} />
        <Field label="CHOOSE 6-DIGIT LOGIN PIN *" value={pin} onChangeText={(v) => setPin(digits(v).slice(0, 6))} keyboardType="number-pad" maxLength={6} placeholder="6 digits (e.g. 123456)" error={errors.pin} />
        <Field label="CO-APPLICANT NAME (OPTIONAL)" value={coApplicant} onChangeText={setCoApplicant} placeholder="Spouse or family co-holder" />
        <Checkbox
          checked={agreed}
          onChange={setAgreed}
          label={
            <Text style={S.body}>
              I accept the{' '}
              <Text style={S.link} onPress={() => navigate('Legal', { doc: 'terms' })}>
                Membership Agreement & Terms
              </Text>
            </Text>
          }
        />
        {errors.agreed ? <Text style={{ color: C.accent, fontSize: 12 }}>{errors.agreed}</Text> : null}
      </Card>

      <Notice text="On successful Razorpay verification, your Membership ID, Digital Card, 7 annual holiday nights, and PDF documents activate automatically." />
      <Button title={`Pay ${plan.price} & Activate Now`} loading={paying} onPress={() => void payAndActivate()} />
      <Button title="Prefer NEFT/RTGS or advisor callback?" variant="outline" loading={requestingCall} onPress={() => void requestCallback()} />
    </Screen>
  );
}

export function MembershipActivatedScreen({ params }: { params?: any }) {
  const { member, profile, family, replace } = useApp();
  const [downloading, setDownloading] = useState<string | null>(null);
  if (!member) {
    return (
      <Screen title="Membership activation">
        <NoMember />
      </Screen>
    );
  }
  const plan = planFor(member);
  const coApplicants = family.filter((f) => f.kind === 'Co-applicant').map((f) => f.name);

  const downloadDoc = async (kind: MembershipDocKind) => {
    setDownloading(kind);
    try {
      await downloadMembershipDocumentPdf(kind, member, {
        plan,
        coApplicants,
        address: [profile?.address, profile?.city, profile?.state, profile?.pin].filter(Boolean).join(', '),
      });
    } catch (e: any) {
      Alert.alert('PDF error', e?.message || 'Could not generate PDF.');
    } finally {
      setDownloading(null);
    }
  };

  return (
    <Screen title="Membership activated" back={null}>
      <Card style={{ backgroundColor: '#ECFDF5', borderColor: '#86EFAC', alignItems: 'center', gap: 6, paddingVertical: 20 }}>
        <Text style={{ fontSize: 38 }}>🎉</Text>
        <Text style={[S.h1, { color: C.primaryDark, textAlign: 'center' }]}>Welcome to My Holidayz!</Text>
        <Text style={[S.body, { textAlign: 'center' }]}>Your membership is active and ready to book holidays.</Text>
      </Card>

      <Card>
        <KV k="Membership ID" v={member.membership_id} bold />
        <KV k="Plan" v={member.plan_name} />
        <KV k="Valid from" v={fmtDate(member.start_date)} />
        <KV k="Valid through" v={fmtDate(member.end_date)} />
        <KV k="Available nights" v={`${member.remaining_nights} nights`} bold />
        {params?.pin ? <KV k="Your login PIN" v={params.pin} bold /> : null}
      </Card>

      <Section title="Download your official PDFs">
        <View style={{ gap: 8 }}>
          <Button title="Download Welcome Letter PDF" variant="outline" icon={ICONS.mail} loading={downloading === 'welcome'} onPress={() => void downloadDoc('welcome')} />
          <Button title="Download Membership Certificate PDF" variant="outline" icon={ICONS.gift} loading={downloading === 'certificate'} onPress={() => void downloadDoc('certificate')} />
          <Button title="Download Membership Agreement PDF" variant="outline" icon={ICONS.doc} loading={downloading === 'agreement'} onPress={() => void downloadDoc('agreement')} />
        </View>
      </Section>

      <Button title="Open Digital Membership Card" icon={ICONS.card} onPress={() => replace('MembershipCard')} />
    </Screen>
  );
}

/** Approved emerald-gold My Holidayz digital membership card front — 1:1 scaled from the 1201×727 approved design. */
export function MemberCardFront({
  m,
  photoUri,
  hint,
}: {
  m: MemberRow;
  photoUri?: string;
  hint?: string;
}) {
  const [cardW, setCardW] = useState(360);
  const s = cardW / 1201;
  const status = cardStatus(m);
  const dotColor = status === 'Active' ? '#4ADE80' : status === 'Pending Activation' ? '#FBBF24' : '#F87171';
  const compactPlan = (m.plan_name || '').trim();

  return (
    <View onLayout={(e) => { const w = e.nativeEvent.layout.width; if (w > 0 && Math.abs(w - cardW) > 0.5) setCardW(w); }} style={{ width: '100%' }}>
      <ImageBackground
        source={CARD_BG}
        style={{ aspectRatio: 1201 / 727, width: '100%', borderRadius: 20, overflow: 'hidden' }}
        imageStyle={{ borderRadius: 20 }}
        resizeMode="cover"
      >
        {/* Row 1: MEMBER NAME & STATUS */}
        <Text allowFontScaling={false} style={{ position: 'absolute', left: 50 * s, top: 299 * s, color: '#D4AF37', fontSize: 17 * s, lineHeight: 20 * s, fontWeight: '700', letterSpacing: 1 * s }}>
          MEMBER NAME
        </Text>
        <View style={{ position: 'absolute', left: 50 * s, top: 322 * s, width: 390 * s, flexDirection: 'row', alignItems: 'center', gap: 10 * s }}>
          {photoUri ? (
            <Image source={{ uri: photoUri }} style={{ width: 28 * s, height: 28 * s, borderRadius: 14 * s, borderWidth: 1.5, borderColor: '#F5D98E' }} />
          ) : null}
          <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontSize: 28 * s, lineHeight: 32 * s, fontWeight: '800', flexShrink: 1 }} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>
            {m.name}
          </Text>
        </View>

        <Text allowFontScaling={false} style={{ position: 'absolute', left: 462 * s, top: 299 * s, color: '#D4AF37', fontSize: 17 * s, lineHeight: 20 * s, fontWeight: '700', letterSpacing: 1 * s }}>
          STATUS
        </Text>
        <View style={{ position: 'absolute', left: 462 * s, top: 323 * s, width: 270 * s, flexDirection: 'row', alignItems: 'center', gap: 10 * s }}>
          <View style={{ width: 14 * s, height: 14 * s, borderRadius: 7 * s, backgroundColor: dotColor }} />
          <Text allowFontScaling={false} style={{ color: '#FFFFFF', fontSize: 22 * s, lineHeight: 26 * s, fontWeight: '700' }} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>
            {status}
          </Text>
        </View>

        {/* Row 2: MEMBER ID & ISSUED */}
        <Text allowFontScaling={false} style={{ position: 'absolute', left: 50 * s, top: 367 * s, color: '#D4AF37', fontSize: 17 * s, lineHeight: 20 * s, fontWeight: '700', letterSpacing: 1 * s }}>
          MEMBER ID
        </Text>
        <Text allowFontScaling={false} style={{ position: 'absolute', left: 50 * s, top: 390 * s, width: 395 * s, color: '#FFFFFF', fontSize: 25 * s, lineHeight: 29 * s, fontWeight: '800', letterSpacing: 0.8 * s }} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>
          {m.membership_id}
        </Text>

        <Text allowFontScaling={false} style={{ position: 'absolute', left: 462 * s, top: 367 * s, color: '#D4AF37', fontSize: 17 * s, lineHeight: 20 * s, fontWeight: '700', letterSpacing: 1 * s }}>
          ISSUED
        </Text>
        <Text allowFontScaling={false} style={{ position: 'absolute', left: 462 * s, top: 390 * s, width: 270 * s, color: '#FFFFFF', fontSize: 21 * s, lineHeight: 25 * s, fontWeight: '700' }} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>
          {fmtDate(m.start_date)}
        </Text>

        {/* Row 3: PLAN & VALID THRU (clears bottom gold wave completely!) */}
        <Text allowFontScaling={false} style={{ position: 'absolute', left: 50 * s, top: 431 * s, color: '#D4AF37', fontSize: 17 * s, lineHeight: 20 * s, fontWeight: '700', letterSpacing: 1 * s }}>
          PLAN
        </Text>
        <Text allowFontScaling={false} style={{ position: 'absolute', left: 50 * s, top: 453 * s, width: 395 * s, color: '#FFFFFF', fontSize: 22 * s, lineHeight: 26 * s, fontWeight: '700' }} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.68}>
          {compactPlan}
        </Text>

        <Text allowFontScaling={false} style={{ position: 'absolute', left: 462 * s, top: 431 * s, color: '#D4AF37', fontSize: 17 * s, lineHeight: 20 * s, fontWeight: '700', letterSpacing: 1 * s }}>
          VALID THRU
        </Text>
        <Text allowFontScaling={false} style={{ position: 'absolute', left: 462 * s, top: 453 * s, width: 270 * s, color: '#FFFFFF', fontSize: 21 * s, lineHeight: 25 * s, fontWeight: '700' }} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>
          {fmtDate(m.end_date)}
        </Text>

        {hint ? (
          <Text allowFontScaling={false} style={{ position: 'absolute', top: 668 * s, right: 60 * s, color: '#F7DF99', fontSize: 21 * s, lineHeight: 24 * s, fontWeight: '700' }}>
            {hint}
          </Text>
        ) : null}
      </ImageBackground>
    </View>
  );
}

/** Approved package-colored back card — 1:1 scaled from the 1201×727 approved Purple/Red design. */
export function MemberCardBack({ m, hint = 'Tap to flip' }: { m: MemberRow; hint?: string }) {
  const [cardW, setCardW] = useState(360);
  const s = cardW / 1201;
  const tier = tierOf(m.tier_color);
  const isRed = (m.tier_color || '').toLowerCase() === 'red';
  const isKnownAsset = isRed || (m.tier_color || '').toLowerCase() === 'purple';
  const bgSource = isRed ? CARD_BACK_RED : CARD_BACK_PURPLE;
  const badgeBg = isRed ? '#7F1D1D' : isKnownAsset ? '#3B0764' : tier.bg2;

  const content = (
    <>
      {/* Exact transparent My Holiday logo (no white box) */}
      <Image
        source={LOGO_WHITE}
        resizeMode="contain"
        style={{ position: 'absolute', left: 66 * s, top: 52 * s, height: 78 * s, width: 256 * s }}
      />

      {/* Package tier pill left of gold airplane ribbon */}
      <View
        style={{
          position: 'absolute',
          left: 660 * s,
          top: 64 * s,
          width: 286 * s,
          height: 56 * s,
          borderRadius: 28 * s,
          backgroundColor: badgeBg,
          borderWidth: Math.max(1, 2 * s),
          borderColor: '#F5D98E',
          alignItems: 'center',
          justifyContent: 'center',
          paddingHorizontal: 14 * s,
        }}
      >
        <Text allowFontScaling={false} style={{ color: '#F7DF99', fontWeight: '800', fontSize: 25 * s, lineHeight: 28 * s, letterSpacing: 0.6 * s }} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.65}>
          {tier.label}
        </Text>
      </View>

      {/* Gold rule under header */}
      <View style={{ position: 'absolute', left: 66 * s, top: 166 * s, width: 889 * s, height: Math.max(1, 2 * s), backgroundColor: '#C59F47' }} />

      {/* Minimal required details only: Membership ID & Package Plan */}
      <Text allowFontScaling={false} style={{ position: 'absolute', left: 66 * s, top: 194 * s, color: '#DFC178', fontSize: 23 * s, lineHeight: 27 * s, fontWeight: '800', letterSpacing: 0.6 * s }}>
        MEMBERSHIP ID
      </Text>
      <Text allowFontScaling={false} style={{ position: 'absolute', left: 66 * s, top: 226 * s, width: 450 * s, color: '#FFFFFF', fontSize: 40 * s, lineHeight: 46 * s, fontWeight: '800' }} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.65}>
        {m.membership_id}
      </Text>

      <Text allowFontScaling={false} style={{ position: 'absolute', left: 535 * s, top: 194 * s, color: '#DFC178', fontSize: 23 * s, lineHeight: 27 * s, fontWeight: '800', letterSpacing: 0.6 * s }}>
        PACKAGE PLAN
      </Text>
      <Text allowFontScaling={false} style={{ position: 'absolute', left: 535 * s, top: 231 * s, width: 600 * s, color: '#F7DF99', fontSize: 33 * s, lineHeight: 38 * s, fontWeight: '800' }} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.65}>
        {m.plan_name}
      </Text>

      {/* Thin gold divider before Terms & Conditions */}
      <View style={{ position: 'absolute', left: 66 * s, top: 300 * s, width: 1063 * s, height: Math.max(1, 2 * s), backgroundColor: '#A88635' }} />

      {/* 3-line Terms & Conditions with generous space above bottom gold wave */}
      <Text allowFontScaling={false} style={{ position: 'absolute', left: 66 * s, top: 326 * s, color: '#DFC178', fontSize: 23 * s, lineHeight: 27 * s, fontWeight: '800', letterSpacing: 0.6 * s }}>
        TERMS & CONDITIONS
      </Text>
      <Text allowFontScaling={false} style={{ position: 'absolute', left: 66 * s, top: 368 * s, width: 1070 * s, color: '#FFFFFF', fontSize: 26 * s, lineHeight: 32 * s, fontWeight: '500' }} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>
        1. This digital card is non-transferable and valid for the registered member only.
      </Text>
      <Text allowFontScaling={false} style={{ position: 'absolute', left: 66 * s, top: 410 * s, width: 1070 * s, color: '#FFFFFF', fontSize: 26 * s, lineHeight: 32 * s, fontWeight: '500' }} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>
        2. Present this card with a valid government photo ID at resort check-in.
      </Text>
      <Text allowFontScaling={false} style={{ position: 'absolute', left: 66 * s, top: 452 * s, width: 1070 * s, color: '#FFFFFF', fontSize: 26 * s, lineHeight: 32 * s, fontWeight: '500' }} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>
        3. Bookings are subject to availability, night balance, and agreement terms.
      </Text>

      {/* Footer cleanly seated below bottom gold wave */}
      <Text allowFontScaling={false} style={{ position: 'absolute', left: 66 * s, top: 666 * s, color: '#DFC178', fontSize: 22 * s, lineHeight: 26 * s, fontWeight: '700' }}>
        Non-transferable card
      </Text>
      <Text allowFontScaling={false} style={{ position: 'absolute', right: 72 * s, top: 666 * s, color: '#F7DF99', fontSize: 22 * s, lineHeight: 26 * s, fontWeight: '700' }}>
        {hint}
      </Text>
    </>
  );

  if (!isKnownAsset) {
    return (
      <View
        onLayout={(e) => { const w = e.nativeEvent.layout.width; if (w > 0 && Math.abs(w - cardW) > 0.5) setCardW(w); }}
        style={{
          aspectRatio: 1201 / 727,
          width: '100%',
          borderRadius: 20,
          overflow: 'hidden',
          backgroundColor: tier.bg2,
          borderWidth: 2,
          borderColor: '#D4AF37',
        }}
      >
        {content}
      </View>
    );
  }

  return (
    <View onLayout={(e) => { const w = e.nativeEvent.layout.width; if (w > 0 && Math.abs(w - cardW) > 0.5) setCardW(w); }} style={{ width: '100%' }}>
      <ImageBackground
        source={bgSource}
        style={{ aspectRatio: 1201 / 727, width: '100%', borderRadius: 20, overflow: 'hidden' }}
        imageStyle={{ borderRadius: 20 }}
        resizeMode="cover"
      >
        {content}
      </ImageBackground>
    </View>
  );
}

function MiniCard({ m, photoUri, onPress }: { m: MemberRow; photoUri?: string; onPress: () => void }) {
  return (
    <TouchableOpacity activeOpacity={0.9} onPress={onPress}>
      <MemberCardFront m={m} photoUri={photoUri} hint={`Tap to open card ${ICONS.chevron}`} />
    </TouchableOpacity>
  );
}

// ---------- Membership tab ----------
export function MembershipScreen(_: { params?: any }) {
  const { member, profile, prefs, navigate, t, refresh, refreshing } = useApp();
  return (
    <Screen title={t('membership')} back={null} onRefresh={member ? refresh : undefined} refreshing={refreshing}>
      {!member ? (
        <NoMember />
      ) : (
        <>
          <MiniCard m={member} photoUri={prefs.showPhotoOnCard ? profile?.photoUri : undefined} onPress={() => navigate('MembershipCard')} />
          <Card>
            <ListRow icon={ICONS.card} title="Digital membership card" subtitle="QR verification, share, full-screen" onPress={() => navigate('MembershipCard')} />
            <ListRow icon={ICONS.info} title="Membership details" subtitle={member.plan_name} onPress={() => navigate('MembershipDetails')} />
            <ListRow icon={ICONS.gift} title="Membership benefits" subtitle="Privileges, resort access, discounts" onPress={() => navigate('Benefits')} />
            <ListRow icon={ICONS.moon} title="Holiday entitlement" subtitle={`${member.remaining_nights} of ${member.annual_nights} nights remaining`} onPress={() => navigate('Entitlements')} />
            <ListRow icon={ICONS.doc} title="Membership documents" subtitle="Agreement, certificate, receipts" onPress={() => navigate('Documents')} />
            <ListRow icon={ICONS.renew} title="Renewal" subtitle={`Expires ${fmtDate(member.end_date)}`} onPress={() => navigate('Renewal')} />
            <ListRow icon={ICONS.upgrade} title="Upgrade" subtitle="Compare plans and request an upgrade" onPress={() => navigate('Upgrade')} />
            <ListRow icon={ICONS.family} title="Family members & co-applicants" onPress={() => navigate('Family')} />
            <ListRow icon={ICONS.pay} title="Payments & transactions" onPress={() => navigate('Payments')} />
            <ListRow icon={ICONS.offer} title="Member offers" onPress={() => navigate('Offers')} />
            <ListRow icon="🏨" title="Affiliated hospitality brands" subtitle="6 hotel groups · 1,000+ 3★ & 4★ resorts" onPress={() => navigate('AffiliatedBrands')} />
            <ListRow icon="📚" title="Travel catalogues" subtitle="Historical, kids, wildlife & global guides" onPress={() => navigate('Catalogues')} />
          </Card>
        </>
      )}
    </Screen>
  );
}

// ---------- Digital card ----------
const QR_TTL = 5 * 60;

function useRotatingToken(memberId?: string) {
  const [token, setToken] = useState('');
  const [left, setLeft] = useState(QR_TTL);
  useEffect(() => {
    if (!memberId) return;
    let issuedAt = 0;
    const rotate = () => {
      const t = makeQrToken();
      issuedAt = Date.now();
      setToken(t);
      registerQrToken(memberId, t, 10);
    };
    rotate();
    setLeft(QR_TTL);
    const iv = setInterval(() => {
      const remaining = QR_TTL - Math.floor((Date.now() - issuedAt) / 1000);
      if (remaining <= 0) {
        rotate();
        setLeft(QR_TTL);
      } else setLeft(remaining);
    }, 1000);
    return () => clearInterval(iv);
  }, [memberId]);
  const mm = Math.floor(left / 60);
  const ss = `${left % 60}`.padStart(2, '0');
  return { token, countdown: `${mm}:${ss}` };
}

export function MembershipCardScreen(_: { params?: any }) {
  const { member, profile, prefs, navigate, refresh } = useApp();
  const { token, countdown } = useRotatingToken(member?.membership_id);
  const flip = useRef(new Animated.Value(0)).current;
  const [back, setBack] = useState(false);
  const [full, setFull] = useState(false);
  const [downloadingCard, setDownloadingCard] = useState(false);

  // Always refresh member record on open so approved profile changes immediately reflect on card & PDF
  useEffect(() => {
    refresh();
  }, []);

  if (!member)
    return (
      <Screen title="Digital membership card">
        <NoMember />
      </Screen>
    );

  const tier = tierOf(member.tier_color);
  const status = cardStatus(member);
  const plan = planFor(member);
  const qrValue = `MYHZ-VERIFY:${token}`;

  const toggle = () => {
    Animated.spring(flip, { toValue: back ? 0 : 1, useNativeDriver: true, friction: 8, tension: 10 }).start();
    setBack(!back);
  };
  const frontRot = flip.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '180deg'] });
  const backRot = flip.interpolate({ inputRange: [0, 1], outputRange: ['180deg', '360deg'] });

  const share = () =>
    Share.share({
      message: `My Holidayz Membership\n${member.name}\nMembership No: ${member.membership_id}\nCategory: ${tier.label} – ${member.plan_name}\nValid: ${fmtDate(member.start_date)} to ${fmtDate(member.end_date)}\nStatus: ${status}\nHelpline: ${SUPPORT.phoneLabel}`,
    });

  const face = { backfaceVisibility: 'hidden' as const, borderRadius: 20, width: '100%' as const, aspectRatio: 1201 / 727 };

  return (
    <Screen title="Digital membership card" subtitle="Tap the card to flip">
      <TouchableOpacity activeOpacity={1} onPress={toggle} style={{ aspectRatio: 1201 / 727, width: '100%' }}>
        {/* Front */}
        <Animated.View style={[face, { transform: [{ perspective: 1000 }, { rotateY: frontRot }] }]}>
          <MemberCardFront m={member} photoUri={prefs.showPhotoOnCard ? profile?.photoUri : undefined} hint="Tap to flip" />
        </Animated.View>
        {/* Back — matching Purple / Red luxury card design (transparent logo, ID + Plan, 4-line T&C, NO QR or buttons) */}
        <Animated.View style={[face, { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, transform: [{ perspective: 1000 }, { rotateY: backRot }] }]}>
          <MemberCardBack m={member} hint="Tap to flip" />
        </Animated.View>
      </TouchableOpacity>

      <View style={S.row}>
        <Button title="Flip card" variant="outline" onPress={toggle} style={{ flex: 1 }} small />
        <Button title="Full screen" variant="secondary" onPress={() => setFull(true)} style={{ flex: 1 }} small />
      </View>
      <View style={S.row}>
        <Button title="Share" icon={ICONS.share} variant="outline" onPress={share} style={{ flex: 1 }} small />
        <Button
          title={downloadingCard ? 'Saving PDF…' : 'Download PDF'}
          icon={ICONS.download}
          variant="outline"
          small
          loading={downloadingCard}
          style={{ flex: 1 }}
          onPress={async () => {
            setDownloadingCard(true);
            try {
              await downloadMembershipCardPdf(member, {
                status,
                tierLabel: tier.label,
                highlights: plan?.highlights || [],
              });
            } catch (e: any) {
              Alert.alert('Download failed', e?.message || 'Could not generate card PDF.');
            } finally {
              setDownloadingCard(false);
            }
          }}
        />
      </View>
      <Button title="Add to Google Wallet / Apple Wallet" icon={ICONS.wallet} variant="dark" onPress={() => Alert.alert('Coming soon', 'Wallet passes for your membership card are coming soon.')} />

      {/* Dedicated Check-In QR Verification block outside the card */}
      <Section title="Resort check-in QR verification">
        <Card style={[S.row, { gap: 14, alignItems: 'center' }]}>
          <TouchableOpacity onPress={() => setFull(true)} style={{ backgroundColor: C.white, padding: 6, borderRadius: 12, borderWidth: 1, borderColor: C.border }}>
            {token ? <QRCode value={qrValue} size={96} /> : null}
          </TouchableOpacity>
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={S.h3}>Scan to verify live</Text>
            <Text style={{ color: C.primary, fontSize: 12, fontWeight: '800' }}>Refreshes in {countdown}</Text>
            <Text style={S.small}>
              Staff scan resolves your live profile from the server — approved profile updates reflect instantly. Tap QR for full screen.
            </Text>
          </View>
        </Card>
      </Section>

      <Notice text="The QR code holds only a secure, short-lived token — no personal data. Authorised resort staff scan it and our server returns your name, membership ID, category, validity and current status." />

      <Section title="Your benefits">
        <Card>
          {(plan?.highlights || ['Holiday booking privileges at partner resorts']).map((h) => (
            <Bullet key={h} icon="✓" text={h} />
          ))}
          <Button title="View all benefits" variant="ghost" small onPress={() => navigate('Benefits')} />
        </Card>
      </Section>

      <Modal visible={full} animationType="fade" onRequestClose={() => setFull(false)}>
        <View style={{ flex: 1, backgroundColor: tier.bg, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 16 }}>
          <View style={{ backgroundColor: C.white, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 6 }}>
            <Image source={LOGO} style={{ width: 130, height: 40 }} resizeMode="contain" />
          </View>
          <Text style={{ color: C.white, fontSize: 22, fontWeight: '900' }}>{member.name}</Text>
          <Text style={{ color: C.white, fontSize: 26, fontWeight: '900', letterSpacing: 2 }}>{member.membership_id}</Text>
          <Text style={{ color: tier.chip, fontWeight: '800' }}>
            {tier.label} · Valid thru {fmtDate(member.end_date)}
          </Text>
          <Badge text={status} tone={statusTone(status)} />
          <View style={{ backgroundColor: C.white, padding: 12, borderRadius: 16 }}>{token ? <QRCode value={qrValue} size={240} /> : null}</View>
          <Text style={{ color: 'rgba(255,255,255,0.85)', fontSize: 12 }}>Refreshes in {countdown}</Text>
          <Button title="Close" variant="outline" onPress={() => setFull(false)} style={{ alignSelf: 'stretch' }} />
        </View>
      </Modal>
    </Screen>
  );
}

const cl = {
  label: { color: 'rgba(255,255,255,0.7)', fontSize: 10, fontWeight: '700' as const },
  value: { color: C.white, fontSize: 13, fontWeight: '700' as const },
};

// ---------- Details ----------
export function MembershipDetailsScreen(_: { params?: any }) {
  const { member, family, navigate } = useApp();
  if (!member)
    return (
      <Screen title="Membership details">
        <NoMember />
      </Screen>
    );
  const plan = planFor(member);
  const co = family.filter((f) => f.kind === 'Co-applicant');
  const status = cardStatus(member);
  return (
    <Screen title="Membership details">
      <Card>
        <KV k="Membership ID" v={member.membership_id} bold />
        <KV k="Membership plan" v={member.plan_name} />
        <KV k="Category" v={tierOf(member.tier_color).label} />
        <KV k="Activation date" v={fmtDate(member.start_date)} />
        <KV k="Expiry date" v={fmtDate(member.end_date)} />
        <KV k="Duration" v={yearsBetween(member.start_date, member.end_date)} />
        <View style={S.between}>
          <Text style={S.body}>Status</Text>
          <Badge text={status} tone={statusTone(status)} />
        </View>
      </Card>
      <Section title="Primary member">
        <Card>
          <KV k="Name" v={member.name} />
          <KV k="Mobile" v={maskPhone(member.phone)} />
          <KV k="Email" v={member.email} />
        </Card>
      </Section>
      <Section title="Co-applicant" action="Manage" onAction={() => navigate('Family')}>
        <Card>
          {co.length ? (
            co.map((c) => (
              <View key={c.id} style={S.between}>
                <View>
                  <Text style={S.h3}>{c.name}</Text>
                  <Text style={S.small}>{c.relation}</Text>
                </View>
                <Badge text={c.status} tone={statusTone(c.status)} />
              </View>
            ))
          ) : (
            <Text style={S.body}>None registered. Add a co-applicant from Family members (requires company approval).</Text>
          )}
        </Card>
      </Section>
      <Section title="Benefits summary" action="See all" onAction={() => navigate('Benefits')}>
        <Card>
          {(plan?.highlights || []).map((h) => (
            <Bullet key={h} icon="✓" text={h} />
          ))}
          <Text style={S.small}>{plan ? `${plan.tenure} · ${plan.coverage}` : ''}</Text>
        </Card>
      </Section>
    </Screen>
  );
}

// ---------- Benefits ----------
export function BenefitsScreen(_: { params?: any }) {
  const { member, navigate } = useApp();
  const plan = planFor(member);
  const purple = member?.tier_color === 'purple';
  return (
    <Screen title="Membership benefits" subtitle={member?.plan_name}>
      <Section title="Included benefits">
        <Card>
          {(plan?.highlights || ['Annual holiday nights at partner resorts']).map((h) => (
            <Bullet key={h} icon="✓" text={h} />
          ))}
        </Card>
      </Section>
      <Section title="Holiday booking privileges">
        <Card>
          <Bullet text={`${member?.annual_nights ?? 7} holiday nights every membership year`} />
          <Bullet text="Request bookings any time through the app or reservation desk" />
          <Bullet text="Priority handling for peak-season requests made 30+ days ahead" />
        </Card>
      </Section>
      <Section title="Resort access">
        <Card>
          <Bullet text={purple ? 'India & International – partner resorts across 195 countries' : 'India & Asia – partner resorts across India and select Asian destinations'} />
          <Bullet text="1,000+ affiliated 3★ and 4★ resorts and hotels" />
        </Card>
      </Section>
      <Section title="Member-exclusive discounts & offers" action="View offers" onAction={() => navigate('Offers')}>
        <Card>
          <Bullet text="Discounts on room upgrades, spa and dining at partner resorts" />
          <Bullet text="Seasonal packages and limited-period promotions for members" />
          <Bullet text="Referral rewards: 2 bonus nights per successful referral" />
        </Card>
      </Section>
      <Section title="Additional services">
        <Card>
          <Bullet text="Dedicated holiday concierge for itinerary planning" />
          <Bullet text={`Member helpline ${SUPPORT.phoneLabel} (${SUPPORT.hours})`} />
          <Bullet text="WhatsApp support for bookings and queries" />
        </Card>
      </Section>
      <Section title="Applicable restrictions">
        <Card>
          <Bullet icon="!" color={C.amber} text="Bookings are subject to availability and confirmation by the reservation desk" />
          <Bullet icon="!" color={C.amber} text="Peak season, blackout dates and minimum/maximum stay rules apply" />
          <Bullet icon="!" color={C.amber} text="Extra guests, upgrades and AMC are charged separately" />
          <Bullet icon="!" color={C.amber} text="Benefits are governed by your membership agreement" />
        </Card>
      </Section>
    </Screen>
  );
}

// ---------- Entitlements ----------
export function EntitlementsScreen(_: { params?: any }) {
  const { member, ent, ledger, bookings, navigate } = useApp();
  const [open, setOpen] = useState<number | null>(null);
  if (!member || !ent)
    return (
      <Screen title="Holiday entitlement">
        <NoMember />
      </Screen>
    );
  const mine = bookings.filter((b) => b.member_id === member.membership_id);
  return (
    <Screen title="Holiday entitlement" subtitle={`Valid ${fmtDate(ent.validFrom)} – ${fmtDate(ent.validTo)}`}>
      <Card>
        <View style={S.row}>
          <Stat label="Allocated" value={ent.allocated} />
          <Stat label="Used" value={ent.used} color={C.amber} />
          <Stat label="Remaining" value={ent.remaining} color={C.primary} />
        </View>
        <View style={S.row}>
          <Stat label="Pending" value={ent.pending} color={C.blue} />
          <Stat label="Available" value={ent.available} color={C.primary} />
          <Stat label="Expiring" value={ent.expiring} color={C.accent} />
        </View>
        <Text style={[S.small, { marginTop: 6 }]}>Used this year</Text>
        <Progress value={ent.used} max={ent.allocated} color={C.amber} />
        <Text style={S.small}>Remaining</Text>
        <Progress value={ent.remaining} max={ent.allocated} />
        {ent.expiring > 0 ? <Notice tone="amber" text={`${ent.expiring} night(s) expire on ${fmtDate(ent.validTo)} unless carried forward as per your plan.`} /> : null}
        <Button title="Book a holiday" onPress={() => navigate('Booking')} style={{ marginTop: 6 }} />
      </Card>

      <Section title="Entitlement ledger">
        {ledger.length === 0 ? (
          <Empty icon={ICONS.history} title="No ledger entries yet" />
        ) : (
          ledger.map((l) => (
            <Card key={l.id}>
              <View style={S.between}>
                <Text style={S.h3}>{l.type}</Text>
                <Text style={{ fontWeight: '900', color: l.nights >= 0 ? C.primary : C.amber }}>
                  {l.nights > 0 ? `+${l.nights}` : l.nights} nights
                </Text>
              </View>
              <Text style={S.body}>{l.description}</Text>
              <Text style={S.small}>
                {fmtDate(l.date || l.created_at)} · Ref {l.reference_id} · Balance {l.balance_after}
              </Text>
            </Card>
          ))
        )}
      </Section>

      <Section title="Holiday usage history">
        {mine.length === 0 ? (
          <Empty icon={ICONS.holidays} title="No holidays yet" />
        ) : (
          mine.map((b) => (
            <Card key={b.id} onPress={() => navigate('BookingDetail', { id: b.id })}>
              <View style={S.between}>
                <Text style={[S.h3, { flex: 1 }]}>{b.resort_name}</Text>
                <Badge text={b.status} tone={statusTone(b.status)} />
              </View>
              <Text style={S.small}>
                {fmtDate(b.check_in)} → {fmtDate(b.check_out)} · {b.nights} night(s) · {b.reference_number}
              </Text>
            </Card>
          ))
        )}
      </Section>

      <Section title="Entitlement rules">
        <Card>
          {ENTITLEMENT_RULES.map((r, i) => (
            <TouchableOpacity key={r.title} onPress={() => setOpen(open === i ? null : i)} style={{ paddingVertical: 8, borderBottomWidth: i < ENTITLEMENT_RULES.length - 1 ? 1 : 0, borderBottomColor: C.border }}>
              <View style={S.between}>
                <Text style={S.h3}>{r.title}</Text>
                <Text style={{ color: C.muted, fontWeight: '900' }}>{open === i ? '−' : '+'}</Text>
              </View>
              {open === i ? <Text style={[S.body, { marginTop: 4 }]}>{r.body}</Text> : null}
            </TouchableOpacity>
          ))}
        </Card>
      </Section>
      <Notice text="Balances are maintained by My Holidayz as per your membership agreement. Nights are deducted only after a booking is confirmed." />
    </Screen>
  );
}

// ---------- Documents ----------
const DOCS: Array<{ key: MembershipDocKind | 'receipts'; title: string; subtitle: string; icon: string }> = [
  { key: 'agreement', title: 'Membership agreement', subtitle: 'Plan schedule, booking & AMC terms (PDF)', icon: ICONS.doc },
  { key: 'welcome', title: 'Welcome letter', subtitle: 'Official onboarding welcome letter (PDF)', icon: ICONS.mail },
  { key: 'certificate', title: 'Membership certificate', subtitle: 'Official certificate of ownership (PDF)', icon: ICONS.gift },
  { key: 'receipts', title: 'Payment receipts', subtitle: 'View & download payment receipt PDFs', icon: ICONS.pay },
];

export function DocumentsScreen(_: { params?: any }) {
  const { member, profile, family, requests, saveRequest, notify, navigate } = useApp();
  const [downloading, setDownloading] = useState<string | null>(null);
  const docReqs = requests.filter((r) => r.kind === 'Document Request');
  const email = member?.email || profile?.email || 'your registered email';
  const plan = planFor(member);
  const coApplicants = family.filter((f) => f.kind === 'Co-applicant').map((f) => f.name);
  const fullAddress = [profile?.address, profile?.city, profile?.state, profile?.pin].filter(Boolean).join(', ');

  const openOrDownload = async (d: (typeof DOCS)[number]) => {
    if (d.key === 'receipts') {
      navigate('Payments', { tab: 'History' });
      return;
    }
    if (!member) {
      navigate('MembershipPlans');
      return;
    }
    setDownloading(d.key);
    try {
      await downloadMembershipDocumentPdf(d.key, member, {
        plan,
        coApplicants,
        address: fullAddress,
      });
    } catch (e: any) {
      Alert.alert('PDF error', e?.message || 'Could not generate PDF document.');
    } finally {
      setDownloading(null);
    }
  };

  const requestEmailCopy = (title: string) => {
    const r: ServiceRequest = { id: uid(), number: refNo('MYH-DOC'), kind: 'Document Request', details: title, status: 'Submitted', createdAt: new Date().toISOString() };
    saveRequest(r);
    notify({ category: 'Membership', title: `Document requested: ${title}`, body: `Request ${r.number}. A stamped copy will be emailed to ${email}.` });
    Alert.alert('Request submitted', `${title} will also be emailed to ${email}. Reference ${r.number}.`);
  };

  return (
    <Screen title="Membership documents">
      <Notice text="Download official PDF copies directly on your phone anytime, or request a signed copy by email." />
      <Card>
        {DOCS.map((d) => (
          <ListRow
            key={d.key}
            icon={d.icon}
            title={d.title}
            subtitle={d.subtitle}
            onPress={() => void openOrDownload(d)}
            right={<Text style={S.link}>{downloading === d.key ? 'Saving…' : d.key === 'receipts' ? 'View' : 'Download PDF'}</Text>}
          />
        ))}
        <ListRow icon={ICONS.shield} title="Terms & conditions" subtitle="View in app" onPress={() => navigate('Legal', { doc: 'terms' })} />
      </Card>
      {member ? (
        <Button
          title="Request stamped copies by email"
          variant="outline"
          icon={ICONS.mail}
          onPress={() =>
            Alert.alert('Request stamped email copy', `Which document would you like emailed to ${email}?`, [
              { text: 'Membership agreement', onPress: () => requestEmailCopy('Membership agreement') },
              { text: 'Welcome letter', onPress: () => requestEmailCopy('Welcome letter') },
              { text: 'Membership certificate', onPress: () => requestEmailCopy('Membership certificate') },
              { text: 'Cancel', style: 'cancel' },
            ])
          }
        />
      ) : null}
      <Section title="Previous requests">
        {docReqs.length === 0 ? (
          <Text style={S.body}>No document requests yet.</Text>
        ) : (
          docReqs.map((r) => (
            <Card key={r.id}>
              <View style={S.between}>
                <Text style={S.h3}>{r.details}</Text>
                <Badge text={r.status} tone={statusTone(r.status)} />
              </View>
              <Text style={S.small}>
                {r.number} · {fmtDate(r.createdAt.slice(0, 10))}
              </Text>
            </Card>
          ))
        )}
      </Section>
    </Screen>
  );
}

// ---------- Renewal ----------
function RequestList({ kinds }: { kinds: ServiceRequest['kind'][] }) {
  const { requests } = useApp();
  const list = requests.filter((r) => kinds.includes(r.kind));
  if (!list.length) return null;
  return (
    <Section title="Your requests">
      {list.map((r) => (
        <Card key={r.id}>
          <View style={S.between}>
            <Text style={S.h3}>
              {r.kind} · {r.number}
            </Text>
            <Badge text={r.status} tone={statusTone(r.status)} />
          </View>
          <Text style={S.small}>{r.details}</Text>
          <Text style={S.small}>{fmtDate(r.createdAt.slice(0, 10))}</Text>
        </Card>
      ))}
    </Section>
  );
}

export function RenewalScreen(_: { params?: any }) {
  const { member, saveRequest, savePayment, notify, requests, navigate } = useApp();
  const openRenewal = requests.find((r) => r.kind === 'Renewal' && (r.status === 'Submitted' || r.status === 'In Progress'));
  const [done, setDone] = useState<string | null>(openRenewal?.number ?? null);
  if (!member)
    return (
      <Screen title="Membership renewal">
        <NoMember />
      </Screen>
    );
  const plan = planFor(member);
  const end = parseISO(member.end_date);
  const daysLeft = Math.round((end.getTime() - parseISO(todayISO()).getTime()) / 86400000);
  const eligible = daysLeft <= 180;
  const opens = new Date(end);
  opens.setDate(opens.getDate() - 180);

  const submit = () => {
    const number = refNo('MYH-REN');
    saveRequest({ id: uid(), number, kind: 'Renewal', details: `Renew ${member.plan_name} (expires ${member.end_date})`, status: 'Submitted', createdAt: new Date().toISOString() });
    savePayment({ id: uid(), title: `Membership renewal – ${member.plan_name}`, kind: 'Renewal', amount: 0, status: 'Pending', reference: number });
    notify({ category: 'Membership', title: 'Renewal request received', body: `Request ${number}. Our membership team will contact you with renewal charges.`, route: { name: 'Renewal' } });
    setDone(number);
  };

  return (
    <Screen title="Membership renewal">
      <Card>
        <KV k="Current plan" v={member.plan_name} />
        <KV k="Renewal date" v={fmtDate(member.end_date)} bold />
        <KV k="Days remaining" v={daysLeft >= 0 ? `${daysLeft} days` : `Expired ${-daysLeft} days ago`} />
        <View style={S.between}>
          <Text style={S.body}>Eligibility</Text>
          <Badge text={eligible ? 'Eligible to renew' : `Opens ${fmtDate(toISO(opens))}`} tone={eligible ? 'green' : 'gray'} />
        </View>
      </Card>
      <Section title="Renewal charges (indicative)">
        <Card>
          <KV k="Plan price" v={plan?.price || 'On request'} />
          <KV k="Annual maintenance" v={plan?.amc || 'On request'} />
          <Text style={S.small}>Final renewal charges are confirmed by the membership team and may include loyalty discounts.</Text>
        </Card>
      </Section>
      {done ? (
        <Card style={{ borderColor: C.primaryBorder }}>
          <Text style={S.h3}>✓ Renewal request submitted</Text>
          <Text style={S.body}>Reference {done}. We will call you to confirm charges and share a secure payment link.</Text>
        </Card>
      ) : (
        <>
          <Button title="Submit renewal request" onPress={submit} disabled={!eligible} />
          {!eligible ? <Text style={S.small}>Renewal opens 180 days before your expiry date.</Text> : null}
        </>
      )}
      <Button
        title="Pay renewal in Payments"
        variant="outline"
        onPress={() => navigate('Payments')}
      />
      <RequestList kinds={['Renewal']} />
    </Screen>
  );
}

// ---------- Upgrade ----------
export function UpgradeScreen(_: { params?: any }) {
  const { member, saveRequest, notify, requests, navigate } = useApp();
  const openUpgrade = requests.find((r) => r.kind === 'Upgrade' && (r.status === 'Submitted' || r.status === 'In Progress'));
  const current = planFor(member);
  const idx = current ? EXPO_PLANS.findIndex((p) => p.id === current.id) : -1;
  const options = useMemo(() => EXPO_PLANS.filter((_, i) => i > idx), [idx]);
  const [sel, setSel] = useState<string | null>(options[0]?.id || null);
  const [done, setDone] = useState<string | null>(openUpgrade?.number ?? null);
  if (!member)
    return (
      <Screen title="Upgrade membership">
        <NoMember />
      </Screen>
    );
  const target = options.find((o) => o.id === sel) || null;
  const diff = target && current ? Math.max(0, priceNum(target.price) - priceNum(current.price)) : 0;

  const submit = () => {
    if (!target) return;
    const number = refNo('MYH-UPG');
    saveRequest({ id: uid(), number, kind: 'Upgrade', details: `${current?.name || member.plan_name} → ${target.name}`, status: 'Submitted', createdAt: new Date().toISOString() });
    notify({ category: 'Membership', title: 'Upgrade request received', body: `Request ${number} to upgrade to ${target.name}. Our team will contact you.`, route: { name: 'Upgrade' } });
    setDone(number);
  };

  return (
    <Screen title="Upgrade membership" subtitle={`Current: ${member.plan_name}`}>
      {options.length === 0 ? (
        <Empty icon={ICONS.star} title="You're on our top plan" body="There are no higher plans available. Contact us for bespoke options." />
      ) : (
        <>
          <Section title="Available upgrades">
            {options.map((o) => (
              <Card key={o.id} onPress={() => setSel(o.id)} style={sel === o.id ? { borderColor: C.primary, borderWidth: 2 } : undefined}>
                <View style={S.between}>
                  <Text style={S.h3}>{o.name}</Text>
                  {sel === o.id ? <Badge text="Selected" tone="green" /> : null}
                </View>
                <Text style={S.small}>
                  {o.tenure} · {o.coverage}
                </Text>
              </Card>
            ))}
          </Section>
          {target ? (
            <Section title="Compare plans">
              <View style={S.row}>
                {[current, target].map((p, i) => (
                  <Card key={i} style={{ flex: 1, alignSelf: 'stretch', backgroundColor: i ? C.primarySoft : C.white }}>
                    <Text style={S.small}>{i ? 'UPGRADE' : 'CURRENT'}</Text>
                    <Text style={S.h3}>{p?.name || member.plan_name}</Text>
                    <Text style={S.small}>{p?.coverage}</Text>
                    <Text style={[S.h3, { marginTop: 4 }]}>{p?.price}</Text>
                    {(p?.highlights || []).map((h) => (
                      <Text key={h} style={S.small}>
                        ✓ {h}
                      </Text>
                    ))}
                  </Card>
                ))}
              </View>
              <Card>
                <Text style={S.h3}>Upgrade benefits</Text>
                {target.highlights
                  .filter((h) => !(current?.highlights || []).includes(h))
                  .map((h) => (
                    <Bullet key={h} icon="✓" text={h} />
                  ))}
                {target.coverage !== current?.coverage ? <Bullet icon="✓" text={`Coverage: ${target.coverage}`} /> : null}
                <View style={S.divider} />
                <KV k="Upgrade charges (indicative)" v={diff ? inr(diff) : 'On request'} bold />
                <Text style={S.small}>Price difference before adjustments for years already used. Final amount is confirmed by the membership team.</Text>
              </Card>
            </Section>
          ) : null}
          {done ? (
            <Card style={{ borderColor: C.primaryBorder }}>
              <Text style={S.h3}>✓ Upgrade request submitted</Text>
              <Text style={S.body}>Reference {done}. Our membership team will contact you shortly.</Text>
            </Card>
          ) : (
            <Button title="Submit upgrade request" onPress={submit} disabled={!target} />
          )}
        </>
      )}
      <Button title="Pay upgrade charges in Payments" variant="outline" onPress={() => navigate('Payments')} />
      <RequestList kinds={['Upgrade', 'Renewal']} />
      <Button title={`Questions? Call ${SUPPORT.phoneLabel}`} variant="ghost" onPress={() => Linking.openURL(`tel:${SUPPORT.phone}`)} />
    </Screen>
  );
}
