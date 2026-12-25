import React, { useMemo, useState } from 'react';
import { Alert, Image, Text, View } from 'react-native';
import { useApp } from '../state/AppContext';
import { Badge, Bullet, Button, Card, ChipRow, Empty, Field, KV, ListRow, Notice, Screen, Section, Stars, statusTone, ICONS } from '../components/ui';
import { C, S } from '../theme';
import { CANCELLATION_POLICY, IMG, destinationById, resortById } from '../data/catalog';
import { fmtDate, inr, todayISO, updateBookingStatus } from '../lib/api';
import { BookingPdfKind, downloadBookingPdf } from '../lib/pdf';
import { Booking, Feedback, PENDING_STATUSES, SupportTicket } from '../lib/types';
import { refNo, uid } from '../lib/store';

const CATS = ['Upcoming', 'Pending', 'Confirmed', 'Completed', 'Cancelled', 'All'] as const;
type Cat = (typeof CATS)[number];

function inCat(b: Booking, c: Cat, today: string): boolean {
  switch (c) {
    case 'Upcoming':
      return b.check_out >= today && !['Cancelled', 'Rejected', 'Completed'].includes(b.status);
    case 'Pending':
      return PENDING_STATUSES.includes(b.status);
    case 'Confirmed':
      return b.status === 'Confirmed';
    case 'Completed':
      return b.status === 'Completed';
    case 'Cancelled':
      return b.status === 'Cancelled' || b.status === 'Rejected';
    default:
      return true;
  }
}

function BookingCard({ b, onPress }: { b: Booking; onPress: () => void }) {
  const r = resortById(b.resort_id);
  return (
    <Card onPress={onPress} style={{ padding: 0, overflow: 'hidden', gap: 0 }}>
      <Image source={r?.image || IMG.hero} style={{ width: '100%', height: 110 }} />
      <View style={{ padding: 14, gap: 4 }}>
        <View style={S.between}>
          <Text style={[S.small, { fontWeight: '800', color: C.primary }]}>{b.reference_number}</Text>
          <Badge text={b.status} tone={statusTone(b.status)} />
        </View>
        <Text style={S.h3}>{b.resort_name}</Text>
        <Text style={S.small}>
          {ICONS.calendar} {fmtDate(b.check_in)} – {fmtDate(b.check_out)} · {b.nights} night(s)
        </Text>
        <Text style={S.small}>
          {b.adults} adult(s), {b.children} child(ren) · {b.room_category}
        </Text>
      </View>
    </Card>
  );
}

export function HolidaysScreen(_: { params?: any }) {
  const { member, bookings, refresh, refreshing, navigate, t } = useApp();
  const [cat, setCat] = useState<Cat>('Upcoming');
  const today = todayISO();
  const mine = useMemo(() => bookings.filter((b) => !member || b.member_id === member.membership_id), [bookings, member]);
  const counts = useMemo(() => Object.fromEntries(CATS.map((c) => [c, mine.filter((b) => inCat(b, c, today)).length])) as Record<Cat, number>, [mine, today]);
  const list = mine.filter((b) => inCat(b, cat, today));

  if (!member) {
    return (
      <Screen title={t('myHolidays')} back={null}>
        <Empty icon={ICONS.holidays} title="No membership linked" body="Link your My Holidayz membership to request and manage holidays." action="Link membership" onAction={() => navigate('LinkMembership')} />
      </Screen>
    );
  }

  return (
    <Screen title={t('myHolidays')} subtitle={`${mine.length} booking(s)`} back={null} onRefresh={refresh} refreshing={refreshing}>
      <Button title="Book a holiday" icon={ICONS.calendar} onPress={() => navigate('Booking')} />
      <ChipRow options={CATS.map((c) => `${c} (${counts[c]})`)} value={`${cat} (${counts[cat]})`} onChange={(v) => setCat(v.split(' (')[0] as Cat)} />
      {list.length === 0 ? (
        <Empty icon={ICONS.holidays} title={`No ${cat.toLowerCase()} bookings`} body="Pull down to refresh, or request a new holiday." action="Book a holiday" onAction={() => navigate('Booking')} />
      ) : (
        list.map((b) => <BookingCard key={b.id} b={b} onPress={() => navigate('BookingDetail', { id: b.id })} />)
      )}
    </Screen>
  );
}

const FLOW = ['Submitted', 'Under Review', 'Awaiting Availability', 'Confirmed'];

function Timeline({ status }: { status: string }) {
  const idx = FLOW.indexOf(status === 'Completed' ? 'Confirmed' : status);
  if (idx < 0) {
    return (
      <View style={{ gap: 6 }}>
        <View style={S.row}>
          <Text style={{ color: C.primary, fontWeight: '900' }}>✓</Text>
          <Text style={S.body}>Submitted</Text>
        </View>
        <View style={S.row}>
          <Text style={{ color: statusTone(status) === 'red' ? C.accent : C.amber, fontWeight: '900' }}>●</Text>
          <Text style={[S.h3, { fontSize: 13 }]}>{status}</Text>
        </View>
      </View>
    );
  }
  return (
    <View style={{ gap: 8 }}>
      {FLOW.map((s, i) => {
        const done = i < idx || status === 'Completed';
        const current = i === idx && status !== 'Completed';
        return (
          <View key={s} style={S.row}>
            <View style={{ width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center', backgroundColor: done ? C.primary : current ? C.primarySoft : '#F3F4F6', borderWidth: current ? 2 : 0, borderColor: C.primary }}>
              <Text style={{ color: done ? C.white : C.primary, fontSize: 11, fontWeight: '900' }}>{done ? '✓' : i + 1}</Text>
            </View>
            <Text style={[S.body, (done || current) && { color: C.text, fontWeight: '800' }]}>{s}</Text>
          </View>
        );
      })}
      {status === 'Completed' ? <Text style={[S.small, { color: C.primary }]}>Holiday completed</Text> : null}
    </View>
  );
}

export function BookingDetailScreen({ params }: { params?: any }) {
  const { bookings, bookingCharges, member, navigate, saveTicket, notify, refresh } = useApp();
  const b = bookings.find((x) => x.id === params?.id);
  const [showPolicy, setShowPolicy] = useState(false);
  const [modOpen, setModOpen] = useState(false);
  const [modText, setModText] = useState('');
  const [busy, setBusy] = useState(false);

  if (!b) {
    return (
      <Screen title="Booking">
        <Empty title="Booking not found" body="It may have been removed. Pull to refresh My Holidays." />
      </Screen>
    );
  }

  const r = resortById(b.resort_id);
  const dest = destinationById(r?.destinationId);
  const est = bookingCharges[b.reference_number];
  const confirmed = b.status === 'Confirmed' || b.status === 'Completed';
  const closed = ['Cancelled', 'Rejected', 'Completed', 'Cancellation Requested'].includes(b.status);
  const history = bookings.filter((x) => x.id !== b.id && x.member_id === b.member_id && (x.resort_id === b.resort_id || x.status === 'Completed'));

  const makeTicket = (subject: string, description: string) => {
    const tk: SupportTicket = {
      id: uid(),
      number: refNo('TKT'),
      category: 'Booking',
      bookingRef: b.reference_number,
      subject,
      description,
      status: 'Open',
      createdAt: new Date().toISOString(),
      updates: [{ at: new Date().toISOString(), by: member?.name || 'Member', text: description }],
    };
    saveTicket(tk);
    return tk;
  };

  const downloadVoucherPdf = async (kind: BookingPdfKind) => {
    setBusy(true);
    try {
      await downloadBookingPdf(kind, b, {
        location: r?.location,
        destination: dest ? `${dest.name}, ${dest.country}` : undefined,
        estimatedCharges: est,
      });
    } catch (e: any) {
      Alert.alert('Could not create PDF', e?.message || 'Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const submitModification = async () => {
    if (!modText.trim()) return Alert.alert('Details needed', 'Please describe the change you need.');
    setBusy(true);
    try {
      const { error } = await updateBookingStatus(b.id, 'Modification Requested');
      if (error) throw new Error(error.message);
      const tk = makeTicket(`Modification request ${b.reference_number}`, modText.trim());
      notify({ category: 'Booking', title: 'Modification request sent', body: `${b.reference_number} · Ticket ${tk.number}`, route: { name: 'BookingDetail', params: { id: b.id } } });
      setModOpen(false);
      setModText('');
      await refresh();
      Alert.alert('Request sent', `Our desk will review your modification request (ticket ${tk.number}).`);
    } catch (e: any) {
      Alert.alert('Could not send', e?.message || 'Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const requestCancel = () => {
    Alert.alert('Request cancellation?', `${CANCELLATION_POLICY.join('\n\n')}\n\nOur desk will process your request as per this policy.`, [
      { text: 'Keep booking', style: 'cancel' },
      {
        text: 'Request cancellation',
        style: 'destructive',
        onPress: async () => {
          setBusy(true);
          try {
            const { error } = await updateBookingStatus(b.id, 'Cancellation Requested');
            if (error) throw new Error(error.message);
            const tk = makeTicket(`Cancellation request ${b.reference_number}`, `Member requested cancellation of ${b.reference_number} (${b.resort_name}, ${b.check_in} – ${b.check_out}).`);
            notify({ category: 'Booking', title: 'Cancellation requested', body: `${b.reference_number} · Ticket ${tk.number}`, route: { name: 'BookingDetail', params: { id: b.id } } });
            await refresh();
          } catch (e: any) {
            Alert.alert('Could not send', e?.message || 'Please try again.');
          } finally {
            setBusy(false);
          }
        },
      },
    ]);
  };

  return (
    <Screen title={b.reference_number} subtitle={b.resort_name}>
      <Image source={r?.image || IMG.hero} style={{ width: '100%', height: 160, borderRadius: 18 }} />
      <Card>
        <View style={S.between}>
          <Text style={S.h2}>{b.resort_name}</Text>
        </View>
        <Badge text={b.status} tone={statusTone(b.status)} />
        {!confirmed && !closed ? <Notice tone="amber" text="This booking is not confirmed yet. It is confirmed only when the status shows “Confirmed”." /> : null}
        <KV k="Booking reference" v={b.reference_number} />
        <KV k="Destination" v={dest ? `${dest.name}, ${dest.country}` : r?.location} />
        <KV k="Check-in" v={fmtDate(b.check_in)} />
        <KV k="Check-out" v={fmtDate(b.check_out)} />
        <KV k="Nights" v={b.nights} />
        <KV k="Guests" v={`${b.adults} adult(s), ${b.children} child(ren)`} />
        <KV k="Room" v={b.room_category} />
        <KV k="Entitlement deduction" v={`${b.nights} night(s)${confirmed ? '' : ' (on confirmation)'}`} />
        <KV k="Estimated charges" v={est !== undefined ? inr(est) : 'To be confirmed'} />
        <KV k="Request date" v={fmtDate(b.created_at)} />
        {confirmed ? <KV k="Voucher number" v={b.voucher_number || 'Being issued'} bold /> : null}
        {b.special_requests ? <Text style={[S.small, { marginTop: 4 }]}>{b.special_requests}</Text> : null}
      </Card>

      <Card>
        <Text style={S.h3}>Booking status</Text>
        <Timeline status={b.status} />
      </Card>

      <Card style={{ gap: 0 }}>
        {confirmed && (
          <>
            <ListRow icon={ICONS.download} title="Download booking confirmation" subtitle="Save or open PDF confirmation" onPress={() => downloadVoucherPdf('Booking confirmation')} />
            <ListRow icon={ICONS.ticket} title="Download holiday voucher" subtitle="Save or open official PDF voucher" onPress={() => downloadVoucherPdf('Holiday voucher')} />
          </>
        )}
        <ListRow icon={ICONS.support} title="Contact booking support" onPress={() => navigate('NewTicket', { category: 'Booking', bookingRef: b.reference_number })} />
        {!closed && <ListRow icon="✏️" title="Request modification" onPress={() => setModOpen((v) => !v)} />}
        {modOpen && (
          <View style={{ gap: 8, paddingBottom: 10 }}>
            <Field value={modText} onChangeText={setModText} placeholder="e.g. change dates to 12–15 Jan, add one child" multiline />
            <Button title="Send modification request" onPress={submitModification} loading={busy} small />
          </View>
        )}
        {!closed && <ListRow icon={ICONS.cross} title="Request cancellation" danger onPress={requestCancel} />}
        <ListRow icon={ICONS.doc} title="View cancellation policy" onPress={() => setShowPolicy((v) => !v)} right={<Text style={S.link}>{showPolicy ? 'Hide' : 'Show'}</Text>} />
        {showPolicy && (
          <View style={{ gap: 6, paddingBottom: 10 }}>
            {CANCELLATION_POLICY.map((p) => (
              <Bullet key={p} text={p} />
            ))}
          </View>
        )}
        {b.status === 'Completed' && <ListRow icon={ICONS.feedback} title="Rate this holiday" onPress={() => navigate('Feedback', { bookingRef: b.reference_number, resortName: b.resort_name })} />}
      </Card>

      <Section title="Booking history">
        {history.length === 0 ? (
          <Text style={S.body}>No other bookings at this resort or past holidays yet.</Text>
        ) : (
          history.map((h) => (
            <Card key={h.id} onPress={() => navigate('BookingDetail', { id: h.id })}>
              <View style={S.between}>
                <Text style={S.h3}>{h.resort_name}</Text>
                <Badge text={h.status} tone={statusTone(h.status)} />
              </View>
              <Text style={S.small}>
                {h.reference_number} · {fmtDate(h.check_in)} – {fmtDate(h.check_out)}
              </Text>
            </Card>
          ))
        )}
      </Section>
    </Screen>
  );
}

const KINDS: Feedback['kind'][] = ['Holiday Rating', 'Resort Feedback', 'Experience', 'Suggestion'];

export function FeedbackScreen({ params }: { params?: any }) {
  const { feedback, saveFeedback } = useApp();
  const p = params || {};
  const [kind, setKind] = useState<Feedback['kind']>(p.bookingRef ? 'Holiday Rating' : 'Resort Feedback');
  const [rating, setRating] = useState(0);
  const [resortName, setResortName] = useState<string>(p.resortName || '');
  const [text, setText] = useState('');
  const needsRating = kind !== 'Suggestion';

  const submit = () => {
    if (needsRating && rating === 0) return Alert.alert('Rating needed', 'Please tap the stars to rate.');
    if (!text.trim() && kind !== 'Holiday Rating') return Alert.alert('Details needed', 'Please write a few words.');
    saveFeedback({
      id: uid(),
      kind,
      bookingRef: p.bookingRef,
      resortName: resortName.trim() || undefined,
      rating: needsRating ? rating : undefined,
      text: text.trim(),
      createdAt: new Date().toISOString(),
    });
    setRating(0);
    setText('');
    Alert.alert('Thank you!', 'Your feedback helps us make every holiday better.');
  };

  return (
    <Screen title="Feedback & Reviews">
      <ChipRow options={KINDS} value={kind} onChange={(v) => setKind(v as Feedback['kind'])} />
      <Card style={{ gap: 12 }}>
        {p.bookingRef ? <Text style={S.small}>Booking {p.bookingRef}</Text> : null}
        {kind !== 'Suggestion' && <Field label="RESORT" value={resortName} onChangeText={setResortName} placeholder="Resort name" />}
        {needsRating && (
          <View style={{ gap: 6 }}>
            <Text style={S.label}>YOUR RATING</Text>
            <Stars value={rating} onChange={setRating} size={32} />
          </View>
        )}
        <Field
          label={kind === 'Suggestion' ? 'YOUR SUGGESTION' : kind === 'Experience' ? 'SHARE YOUR TRAVEL EXPERIENCE' : 'COMMENTS'}
          value={text}
          onChangeText={setText}
          multiline
          placeholder="Tell us what you loved or what we can improve"
        />
        <Button title="Submit feedback" onPress={submit} />
      </Card>
      <Section title="Your previous feedback">
        {feedback.length === 0 ? (
          <Text style={S.body}>No feedback submitted yet.</Text>
        ) : (
          feedback.map((f) => (
            <Card key={f.id}>
              <View style={S.between}>
                <Badge text={f.kind} tone="blue" />
                <Text style={S.small}>{fmtDate(f.createdAt)}</Text>
              </View>
              {f.resortName ? <Text style={S.h3}>{f.resortName}</Text> : null}
              {f.rating ? <Stars value={f.rating} size={16} /> : null}
              {f.text ? <Text style={S.body}>{f.text}</Text> : null}
            </Card>
          ))
        )}
      </Section>
    </Screen>
  );
}
