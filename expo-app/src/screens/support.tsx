import React, { useState } from 'react';
import { Alert, Image, Linking, Text, TouchableOpacity, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useApp } from '../state/AppContext';
import { C, S } from '../theme';
import { FAQS, SUPPORT } from '../data/catalog';
import { Badge, Button, Card, ChipRow, Empty, Field, ICONS, KV, ListRow, Notice, Screen, Section, statusTone } from '../components/ui';
import { SupportTicket, TicketAttachment, TicketStatus } from '../lib/types';
import { fmtDate, uploadMemberImageBestEffort } from '../lib/api';
import { refNo, uid } from '../lib/store';

const CATEGORIES = ['Booking', 'Membership', 'Payment', 'Cancellation', 'Account', 'Feedback', 'Other'];
const TICKET_FLOW: TicketStatus[] = ['Open', 'In Progress', 'Waiting for Customer', 'Resolved', 'Closed'];

const open = (url: string) => Linking.openURL(url).catch(() => Alert.alert('Unable to open', 'This action is not supported on your device.'));

export function SupportScreen() {
  const { profile, tickets, navigate } = useApp();
  const signedIn = !!profile;
  const sorted = [...tickets].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return (
    <Screen title="Help & support">
      <Card style={{ gap: 10 }}>
        <Text style={S.h2}>Contact My Holidayz</Text>
        <Text style={S.small}>{SUPPORT.hours}</Text>
        <View style={S.row}>
          <Button title="Call" icon={ICONS.phone} style={{ flex: 1 }} onPress={() => open(`tel:${SUPPORT.phone}`)} />
          <Button title="WhatsApp" icon={ICONS.whatsapp} variant="secondary" style={{ flex: 1 }} onPress={() => open(`https://wa.me/${SUPPORT.whatsapp}?text=${encodeURIComponent('Hello My Holidayz, I need help with my membership.')}`)} />
        </View>
        <Button title={SUPPORT.email} icon={ICONS.mail} variant="outline" onPress={() => open(`mailto:${SUPPORT.email}?subject=${encodeURIComponent('Member support request')}`)} />
        <Text style={S.small}>
          {ICONS.pin} {SUPPORT.address}
        </Text>
      </Card>

      {signedIn && (
        <Section title="How can we help?">
          <Card style={{ gap: 0, paddingVertical: 4 }}>
            <ListRow icon={ICONS.holidays} title="Booking-related complaint" onPress={() => navigate('NewTicket', { category: 'Booking' })} />
            <ListRow icon={ICONS.card} title="Membership query" onPress={() => navigate('NewTicket', { category: 'Membership' })} />
            <ListRow icon={ICONS.pay} title="Payment query" onPress={() => navigate('NewTicket', { category: 'Payment' })} />
            <ListRow icon={ICONS.cross} title="Cancellation assistance" onPress={() => navigate('NewTicket', { category: 'Cancellation' })} />
            <ListRow icon={ICONS.ticket} title="Raise another ticket" onPress={() => navigate('NewTicket')} />
          </Card>
        </Section>
      )}

      <Card style={{ gap: 0, paddingVertical: 4 }}>
        <ListRow icon={ICONS.info} title="Frequently asked questions" onPress={() => navigate('Faq')} />
      </Card>

      {signedIn && (
        <Section title={`My tickets (${tickets.length})`}>
          {sorted.length === 0 ? (
            <Text style={S.body}>You haven’t raised any tickets yet.</Text>
          ) : (
            sorted.map((t) => (
              <Card key={t.id} onPress={() => navigate('TicketDetail', { id: t.id })}>
                <View style={S.between}>
                  <Text style={[S.small, { fontWeight: '800', color: C.primary }]}>
                    {t.number} · {t.category}
                  </Text>
                  <Badge text={t.status} tone={statusTone(t.status)} />
                </View>
                <Text style={S.h3}>{t.subject}</Text>
                <Text style={S.small}>Raised {fmtDate(t.createdAt.slice(0, 10))}</Text>
              </Card>
            ))
          )}
        </Section>
      )}
    </Screen>
  );
}

export function NewTicketScreen({ params }: { params?: any }) {
  const { bookings, member, memberKey, saveTicket, notify, replace } = useApp();
  const [category, setCategory] = useState<string>(params?.category || 'Booking');
  const [bookingRef, setBookingRef] = useState<string>(params?.bookingRef || '');
  const [subject, setSubject] = useState<string>(params?.subject || '');
  const [description, setDescription] = useState('');
  const [attachments, setAttachments] = useState<TicketAttachment[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const myBookings = bookings.filter((b) => !member || b.member_id === member.membership_id).slice(0, 8);

  const attachPhoto = () => {
    if (attachments.length >= 4) {
      return Alert.alert('Limit reached', 'You can attach up to 4 images per ticket.');
    }
    Alert.alert('Attach screenshot or photo', 'Choose a source', [
      {
        text: 'Photo library',
        onPress: async () => {
          const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
          if (perm.status !== 'granted') return Alert.alert('Permission needed', 'Allow photo library access to attach images.');
          const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.65 });
          if (!res.canceled && res.assets[0]) {
            const a = res.assets[0];
            setAttachments((prev) => [...prev, { uri: a.uri, name: a.fileName || `photo-${prev.length + 1}.jpg` }]);
          }
        },
      },
      {
        text: 'Take photo',
        onPress: async () => {
          const perm = await ImagePicker.requestCameraPermissionsAsync();
          if (perm.status !== 'granted') return Alert.alert('Permission needed', 'Allow camera access to take a photo.');
          const res = await ImagePicker.launchCameraAsync({ quality: 0.65 });
          if (!res.canceled && res.assets[0]) {
            const a = res.assets[0];
            setAttachments((prev) => [...prev, { uri: a.uri, name: a.fileName || `photo-${prev.length + 1}.jpg` }]);
          }
        },
      },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const submit = async () => {
    const e: Record<string, string> = {};
    if (subject.trim().length < 4) e.subject = 'Add a short subject';
    if (description.trim().length < 10) e.description = 'Please describe your query (at least 10 characters)';
    setErrors(e);
    if (Object.keys(e).length) return;
    setSubmitting(true);
    try {
      const uploadedAttachments = attachments.length
        ? await Promise.all(
            attachments.map(async (att) => ({
              name: att.name,
              uri: await uploadMemberImageBestEffort(att.uri, 'tickets', memberKey || 'GUEST'),
            }))
          )
        : undefined;
      const now = new Date().toISOString();
      const t: SupportTicket = {
        id: uid(),
        number: refNo('MYH-TKT'),
        category,
        bookingRef: bookingRef || undefined,
        subject: subject.trim(),
        description: description.trim(),
        status: 'Open',
        createdAt: now,
        updates: [{ at: now, by: 'You', text: description.trim() }],
        attachments: uploadedAttachments,
      };
      saveTicket(t);
      notify({ category: 'Announcement', title: `Ticket ${t.number} raised`, body: `We’ve received your ${category.toLowerCase()} query. Our team usually replies within 24 hours.`, route: { name: 'TicketDetail', params: { id: t.id } } });
      replace('TicketDetail', { id: t.id, justCreated: true });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Screen title="Raise a support ticket" footer={<Button title="Submit ticket" loading={submitting} onPress={() => void submit()} />}>
      <Card style={{ gap: 12 }}>
        <Text style={S.label}>QUERY CATEGORY</Text>
        <ChipRow options={CATEGORIES} value={category} onChange={setCategory} />
        {myBookings.length > 0 && (
          <>
            <Text style={S.label}>BOOKING REFERENCE (IF APPLICABLE)</Text>
            <ChipRow options={['None', ...myBookings.map((b) => b.reference_number)]} value={bookingRef || 'None'} onChange={(v) => setBookingRef(v === 'None' ? '' : v)} />
          </>
        )}
        <Field label="SUBJECT" value={subject} onChangeText={setSubject} error={errors.subject} />
        <Field label="DESCRIPTION" value={description} onChangeText={setDescription} multiline error={errors.description} />
        <Text style={S.label}>ATTACHMENTS (OPTIONAL, MAX 4)</Text>
        {attachments.length > 0 ? (
          <View style={[S.wrap, { gap: 8 }]}>
            {attachments.map((att, idx) => (
              <View key={`${att.uri}-${idx}`} style={{ alignItems: 'center', gap: 4 }}>
                <Image source={{ uri: att.uri }} style={{ width: 68, height: 68, borderRadius: 10 }} />
                <TouchableOpacity onPress={() => setAttachments((prev) => prev.filter((_, i) => i !== idx))}>
                  <Text style={[S.small, { color: C.accent, fontWeight: '700' }]}>Remove</Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        ) : null}
        <Button title={`Attach photo (${attachments.length}/4)`} variant="outline" icon={ICONS.doc} small onPress={attachPhoto} />
      </Card>
    </Screen>
  );
}

export function TicketDetailScreen({ params }: { params?: any }) {
  const { tickets, saveTicket } = useApp();
  const t = tickets.find((x) => x.id === params?.id);
  const [reply, setReply] = useState('');
  if (!t)
    return (
      <Screen title="Ticket">
        <Empty title="Ticket not found" />
      </Screen>
    );
  const stepIndex = TICKET_FLOW.indexOf(t.status);
  const closed = t.status === 'Closed';

  const send = () => {
    if (!reply.trim()) return;
    const now = new Date().toISOString();
    saveTicket({ ...t, status: t.status === 'Waiting for Customer' || t.status === 'Resolved' ? 'Open' : t.status, updates: [...t.updates, { at: now, by: 'You', text: reply.trim() }] });
    setReply('');
  };
  const close = () =>
    Alert.alert('Close this ticket?', 'Close it if your query has been resolved.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Close ticket', onPress: () => saveTicket({ ...t, status: 'Closed', updates: [...t.updates, { at: new Date().toISOString(), by: 'You', text: 'Ticket closed by member.' }] }) },
    ]);

  return (
    <Screen title={t.number} subtitle={t.category}>
      {params?.justCreated && <Notice tone="green" text="Your ticket has been raised. You’ll be notified here when our team responds." />}
      <Card style={{ gap: 4 }}>
        <View style={S.between}>
          <Text style={[S.h2, { flex: 1 }]}>{t.subject}</Text>
          <Badge text={t.status} tone={statusTone(t.status)} />
        </View>
        <KV k="Category" v={t.category} />
        {t.bookingRef ? <KV k="Booking reference" v={t.bookingRef} /> : null}
        <KV k="Raised on" v={fmtDate(t.createdAt.slice(0, 10))} />
      </Card>

      {t.attachments && t.attachments.length > 0 ? (
        <Card style={{ gap: 8 }}>
          <Text style={S.h3}>Attachments ({t.attachments.length})</Text>
          <View style={[S.wrap, { gap: 8 }]}>
            {t.attachments.map((att, i) => (
              <Image key={`${att.uri}-${i}`} source={{ uri: att.uri }} style={{ width: 84, height: 84, borderRadius: 10, borderWidth: 1, borderColor: C.border }} />
            ))}
          </View>
        </Card>
      ) : null}

      <Card style={{ gap: 8 }}>
        <Text style={S.h3}>Status</Text>
        <View style={[S.row, { justifyContent: 'space-between' }]}>
          {TICKET_FLOW.map((s, i) => (
            <View key={s} style={{ alignItems: 'center', flex: 1, gap: 4 }}>
              <View style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: i <= stepIndex ? C.primary : '#D1D5DB' }} />
              <Text style={{ fontSize: 9, textAlign: 'center', color: i <= stepIndex ? C.text : C.muted, fontWeight: '700' }}>{s}</Text>
            </View>
          ))}
        </View>
      </Card>

      <Section title="Conversation">
        {t.updates.map((u, i) => (
          <View key={i} style={{ alignSelf: u.by === 'You' ? 'flex-end' : 'flex-start', maxWidth: '85%', backgroundColor: u.by === 'You' ? C.primarySoft : C.white, borderRadius: 14, padding: 12, borderWidth: 1, borderColor: C.border }}>
            <Text style={[S.small, { fontWeight: '800' }]}>
              {u.by} · {new Date(u.at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
            </Text>
            <Text style={S.body}>{u.text}</Text>
          </View>
        ))}
      </Section>

      {!closed && (
        <Card style={{ gap: 10 }}>
          <Field value={reply} onChangeText={setReply} placeholder="Add more details or reply…" multiline />
          <View style={S.row}>
            <Button title="Send" onPress={send} style={{ flex: 1 }} />
            <Button title="Close ticket" variant="outline" onPress={close} style={{ flex: 1 }} />
          </View>
        </Card>
      )}
    </Screen>
  );
}

export function FaqScreen() {
  const [q, setQ] = useState('');
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const list = FAQS.filter((f) => (f.q + f.a).toLowerCase().includes(q.toLowerCase()));
  return (
    <Screen title="Frequently asked questions">
      <Field value={q} onChangeText={setQ} placeholder={`${ICONS.search} Search FAQs`} />
      {list.map((f, i) => (
        <Card key={f.q} style={{ gap: 6 }}>
          <TouchableOpacity onPress={() => setOpenIdx(openIdx === i ? null : i)} style={S.between}>
            <Text style={[S.h3, { flex: 1 }]}>{f.q}</Text>
            <Text style={{ fontSize: 18, color: C.primary, fontWeight: '900' }}>{openIdx === i ? '−' : '+'}</Text>
          </TouchableOpacity>
          {openIdx === i && <Text style={S.body}>{f.a}</Text>}
        </Card>
      ))}
      {list.length === 0 && <Empty title="No matching questions" body="Try different words, or contact our support team." />}
    </Screen>
  );
}
