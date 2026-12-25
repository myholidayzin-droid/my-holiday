import React, { useState } from 'react';
import { Alert, Linking, Text, View } from 'react-native';
import { useApp } from '../state/AppContext';
import { S } from '../theme';
import { Badge, Button, Card, ChipRow, Empty, ICONS, KV, Notice, Screen, statusTone } from '../components/ui';
import { SUPPORT } from '../data/catalog';
import { fmtDate, inr } from '../lib/api';
import { downloadPaymentReceiptPdf } from '../lib/pdf';
import { formatRazorpayError, processRazorpayPayment } from '../lib/razorpay';
import { uid } from '../lib/store';
import { Payment } from '../lib/types';

type Item = Payment & { synthetic?: boolean };

const TABS = ['Pending', 'History', 'Refunds'];
const amountLabel = (n: number) => (n > 0 ? inr(n) : 'To be confirmed');

export function PaymentsScreen({ params }: { params?: any }) {
  const { payments, bookings, bookingCharges, member, profile, savePayment, notify, refresh, refreshing } = useApp();
  const [tab, setTab] = useState<string>(params?.tab && TABS.includes(params.tab) ? params.tab : 'Pending');
  const [payingId, setPayingId] = useState<string | null>(null);
  const [receiptId, setReceiptId] = useState<string | null>(null);

  const fromBookings: Item[] = bookings
    .filter((b) => b.status === 'Payment Pending' && (!member || b.member_id === member.membership_id))
    .filter((b) => !payments.some((p) => p.bookingRef === b.reference_number))
    .map((b) => ({
      id: `bk-${b.id}`,
      title: `Booking charges – ${b.resort_name}`,
      kind: 'Booking Charges',
      amount: bookingCharges[b.reference_number] || 0,
      status: 'Pending',
      dueDate: b.check_in,
      bookingRef: b.reference_number,
      reference: b.reference_number,
      synthetic: true,
    }));

  const pending: Item[] = [...fromBookings, ...payments.filter((p) => p.status === 'Pending')];
  const history = payments.filter((p) => p.status === 'Paid' || p.status === 'Failed');
  const refunds = payments.filter((p) => p.status === 'Refund Initiated' || p.status === 'Refunded');
  const list = tab === 'Pending' ? pending : tab === 'History' ? history : refunds;

  const requestLink = (p: Item) => {
    const msg = `Hello My Holidayz, please send me a secure payment link for "${p.title}"${p.reference ? ` (ref ${p.reference})` : ''}${member ? `. Membership ID: ${member.membership_id}` : ''}.`;
    notify({ category: 'Payment', title: 'Payment link requested', body: `${p.title} – our team will share a secure payment link.`, route: { name: 'Payments' } });
    Linking.openURL(`https://wa.me/${SUPPORT.whatsapp}?text=${encodeURIComponent(msg)}`);
  };

  const pay = async (p: Item) => {
    if (!p.amount || p.amount <= 0) {
      return Alert.alert(
        'Amount pending confirmation',
        'Our team has not finalized the payable amount for this item yet. Request a payment link on WhatsApp or check back once confirmed.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Request payment link', onPress: () => requestLink(p) },
        ]
      );
    }
    const basePayment: Payment = {
      id: p.synthetic ? uid() : p.id,
      title: p.title,
      kind: p.kind,
      amount: p.amount,
      status: p.status,
      dueDate: p.dueDate,
      bookingRef: p.bookingRef,
      reference: p.reference,
    };
    setPayingId(p.id);
    try {
      const paid = await processRazorpayPayment({
        payment: basePayment,
        memberKey: member?.membership_id || profile?.email || 'GUEST',
        prefill: {
          name: member?.name || profile?.name,
          email: member?.email || profile?.email,
          contact: member?.phone || profile?.phone,
        },
      });
      savePayment(paid);
      notify({
        category: 'Payment',
        title: 'Payment successful',
        body: `${paid.title} (${inr(paid.amount)}) completed via Razorpay.`,
        route: { name: 'Payments' },
      });
      setTab('History');
      Alert.alert('Payment successful', `Paid ${inr(paid.amount)} for ${paid.title}.\nPayment ID: ${paid.razorpayPaymentId || 'Recorded'}`, [
        { text: 'Download receipt PDF', onPress: () => void receipt(paid) },
        { text: 'OK' },
      ]);
    } catch (e: any) {
      const { cancelled, message } = formatRazorpayError(e);
      if (!cancelled) {
        Alert.alert('Payment failed', message);
      }
    } finally {
      setPayingId(null);
    }
  };

  const receipt = async (p: Payment) => {
    setReceiptId(p.id);
    try {
      await downloadPaymentReceiptPdf(p, {
        memberId: member?.membership_id,
        memberName: member?.name || profile?.name,
      });
    } catch (e: any) {
      Alert.alert('Receipt error', e?.message || 'Could not generate payment receipt PDF.');
    } finally {
      setReceiptId(null);
    }
  };

  return (
    <Screen title="Payments & transactions" onRefresh={refresh} refreshing={refreshing}>
      <Notice text="Holiday nights are deducted from your entitlement balance and never charged here. This section only covers monetary payments such as upgrades, extra guests, renewals and resort charges." />
      <ChipRow options={TABS.map((t) => `${t} (${t === 'Pending' ? pending.length : t === 'History' ? history.length : refunds.length})`)} value={`${tab} (${list.length})`} onChange={(v) => setTab(v.split(' (')[0])} />
      {list.length === 0 ? (
        <Empty
          icon={tab === 'Refunds' ? ICONS.renew : ICONS.pay}
          title={tab === 'Pending' ? 'No pending payments' : tab === 'History' ? 'No transactions yet' : 'No refunds'}
          body={tab === 'Pending' ? 'Charges for bookings, renewals and upgrades will appear here once confirmed by our team.' : undefined}
        />
      ) : (
        list.map((p) => (
          <Card key={p.id}>
            <View style={S.between}>
              <Text style={[S.h3, { flex: 1 }]}>{p.title}</Text>
              <Badge text={p.status} tone={statusTone(p.status)} />
            </View>
            <KV k="Type" v={p.kind} />
            <KV k="Amount" v={amountLabel(p.amount)} bold />
            {p.reference ? <KV k="Reference" v={p.reference} /> : null}
            {p.dueDate ? <KV k="Due" v={fmtDate(p.dueDate)} /> : null}
            {p.paidAt ? <KV k="Date" v={fmtDate(p.paidAt.slice(0, 10))} /> : null}
            {tab === 'Pending' ? (
              <View style={[S.row, { marginTop: 6 }]}>
                <Button title={payingId === p.id ? 'Processing…' : 'Pay now'} small loading={payingId === p.id} disabled={!!payingId} style={{ flex: 1 }} onPress={() => void pay(p)} />
                <Button title="Request link" variant="outline" small disabled={!!payingId} style={{ flex: 1 }} onPress={() => requestLink(p)} />
              </View>
            ) : tab === 'History' && p.status === 'Paid' ? (
              <Button title={receiptId === p.id ? 'Preparing PDF…' : 'Download receipt'} icon={ICONS.download} variant="secondary" small loading={receiptId === p.id} onPress={() => void receipt(p)} style={{ marginTop: 6 }} />
            ) : tab === 'Refunds' ? (
              <Text style={S.small}>{p.status === 'Refunded' ? 'Refund credited to your original payment method.' : 'Refunds usually reach your account within 5–7 working days.'}</Text>
            ) : null}
          </Card>
        ))
      )}
    </Screen>
  );
}
