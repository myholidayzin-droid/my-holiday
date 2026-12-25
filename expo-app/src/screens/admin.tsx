import React, { useCallback, useEffect, useState } from 'react';
import { Alert, Image, Share, Text, View } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { useApp } from '../state/AppContext';
import { Badge, Button, Card, Chip, ChipRow, Empty, Field, KV, Notice, Screen, Stat, statusTone, ICONS } from '../components/ui';
import { C, S } from '../theme';
import { EXPO_PLANS } from '../data/appData';
import { downloadAdminReportPdf } from '../lib/pdf';
import {
  addDays,
  addLedgerEntry,
  adminCreateMember,
  adminDeleteCmsItem,
  adminSaveCmsItem,
  adminSaveFamilyMember,
  adminSavePayment,
  adminSaveTicket,
  adminUpdateMember,
  cardStatus,
  CmsAnnouncement,
  CmsDestination,
  CmsOffer,
  CmsResort,
  digits,
  fetchAllFamilyForAdmin,
  fetchAllMembersForAdmin,
  fetchAllPaymentsForAdmin,
  fetchAllTicketsForAdmin,
  fetchCmsItems,
  fetchProfileChangeRequests,
  findMemberById,
  fmtDate,
  inr,
  isValidEmail,
  last10,
  RemoteFamilyRow,
  RemotePaymentRow,
  RemoteServiceRequest,
  RemoteTicketRow,
  resolveProfileChangeRequest,
  sendTransactionalEmail,
  syncBookingEntitlement,
  todayISO,
  updateBookingStatus,
  uploadMemberImageBestEffort,
  verifyMemberQr,
  VerifyQrResult,
} from '../lib/api';
import { Booking, BOOKING_STATUSES, BookingStatus, Payment, PENDING_STATUSES, TicketStatus } from '../lib/types';
import { uid } from '../lib/store';
import { MemberRow } from '../lib/supabase';

const FILTERS = ['Pending', 'All', ...BOOKING_STATUSES, 'Completed', 'Modification Requested', 'Cancellation Requested'];
const PAYMENT_KINDS: Payment['kind'][] = ['Booking Charges', 'Guest Charges', 'Resort Charges', 'Renewal', 'Upgrade', 'AMC'];
const TICKET_STATUSES: TicketStatus[] = ['Open', 'In Progress', 'Waiting for Customer', 'Resolved', 'Closed'];
const DB_PLAN_MAP: Record<string, { dbPlanId: string; planName: string; tierColor: 'red' | 'purple'; years: number }> = {
  'Red Membership (5 Years)': { dbPlanId: 'plan-red-5yr', planName: 'Red Membership (5 Years)', tierColor: 'red', years: 5 },
  'Red Membership (10 Years)': { dbPlanId: 'plan-red-10yr', planName: 'Red Membership (10 Years)', tierColor: 'red', years: 10 },
  'Purple Membership (5 Years)': { dbPlanId: 'plan-purple-5yr', planName: 'Purple Membership (5 Years)', tierColor: 'purple', years: 5 },
  'Purple Membership (10 Years)': { dbPlanId: 'plan-purple-10yr', planName: 'Purple Membership (10 Years)', tierColor: 'purple', years: 10 },
};

export function AdminScreen({ params }: { params?: any }) {
  const { isAdmin, bookings, refresh, refreshing, refreshCms } = useApp();
  const [section, setSection] = useState<'Bookings' | 'Tickets' | 'Family' | 'Members' | 'CMS' | 'Reports' | 'Profile Changes' | 'Verify QR' | 'Payments'>(
    params?.section || 'Bookings'
  );

  useEffect(() => {
    if (params?.section) setSection(params.section);
  }, [params?.section]);
  const [filter, setFilter] = useState('Pending');
  const [profFilter, setProfFilter] = useState<'Pending' | 'All'>('Pending');
  const [ticketFilter, setTicketFilter] = useState<'Open' | 'All'>('Open');
  const [familyFilter, setFamilyFilter] = useState<'Pending' | 'All'>('Pending');
  const [memberId, setMemberId] = useState('');
  const [adjusting, setAdjusting] = useState(false);
  const [lookup, setLookup] = useState<MemberRow | null>(null);
  const [profileReqs, setProfileReqs] = useState<RemoteServiceRequest[]>([]);
  const [adminTickets, setAdminTickets] = useState<RemoteTicketRow[]>([]);
  const [adminFamily, setAdminFamily] = useState<RemoteFamilyRow[]>([]);
  const [adminMembers, setAdminMembers] = useState<MemberRow[]>([]);
  const [loadingReqs, setLoadingReqs] = useState(false);
  const [resolvingId, setResolvingId] = useState<string | null>(null);

  const [camPerm, requestCamPerm] = useCameraPermissions();
  const [scannerOpen, setScannerOpen] = useState(false);
  const [qrInput, setQrInput] = useState('');
  const [verifyingQr, setVerifyingQr] = useState(false);
  const [qrResult, setQrResult] = useState<VerifyQrResult | null>(null);
  const [qrSearched, setQrSearched] = useState(false);

  const [adminPayments, setAdminPayments] = useState<RemotePaymentRow[]>([]);
  const [loadingPayments, setLoadingPayments] = useState(false);
  const [payMemberId, setPayMemberId] = useState('');
  const [payTitle, setPayTitle] = useState('');
  const [payKind, setPayKind] = useState<Payment['kind']>('Booking Charges');
  const [payAmount, setPayAmount] = useState('');
  const [payRef, setPayRef] = useState('');
  const [savingAdminPay, setSavingAdminPay] = useState(false);

  const loadAdminLists = useCallback(async () => {
    if (!isAdmin) return;
    setLoadingReqs(true);
    setLoadingPayments(true);
    try {
      const [reqs, pays, tkts, fam, mems] = await Promise.all([
        fetchProfileChangeRequests().catch(() => null),
        fetchAllPaymentsForAdmin().catch(() => null),
        fetchAllTicketsForAdmin().catch(() => null),
        fetchAllFamilyForAdmin().catch(() => null),
        fetchAllMembersForAdmin().catch(() => null),
      ]);
      if (reqs) setProfileReqs(reqs);
      if (pays) setAdminPayments(pays);
      if (tkts) setAdminTickets(tkts);
      if (fam) setAdminFamily(fam);
      if (mems) setAdminMembers(mems);
    } finally {
      setLoadingReqs(false);
      setLoadingPayments(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    void loadAdminLists();
  }, [loadAdminLists]);

  const handleRefresh = async () => {
    await Promise.all([refresh(), loadAdminLists()]);
  };

  if (!isAdmin) {
    return (
      <Screen title="Admin Operations">
        <Empty icon={ICONS.lock} title="Admin access only" body="This area is available to My Holidayz reservation staff." />
      </Screen>
    );
  }

  const pending = bookings.filter((b) => PENDING_STATUSES.includes(b.status)).length;
  const confirmed = bookings.filter((b) => b.status === 'Confirmed').length;
  const pendingProfCount = profileReqs.filter((r) => r.payload.status === 'Submitted' || r.payload.status === 'In Progress').length;
  const openTicketsCount = adminTickets.filter((r) => r.payload.status !== 'Closed' && r.payload.status !== 'Resolved').length;
  const pendingFamilyCount = adminFamily.filter((r) => r.payload.status === 'Pending Approval').length;
  const list = bookings.filter((b) => (filter === 'All' ? true : filter === 'Pending' ? PENDING_STATUSES.includes(b.status) : b.status === filter));
  const visibleProfileReqs = profileReqs.filter((r) =>
    profFilter === 'All' ? true : r.payload.status === 'Submitted' || r.payload.status === 'In Progress'
  );
  const visibleTickets = adminTickets.filter((r) =>
    ticketFilter === 'All' ? true : r.payload.status !== 'Closed' && r.payload.status !== 'Resolved'
  );
  const visibleFamily = adminFamily.filter((r) =>
    familyFilter === 'All' ? true : r.payload.status === 'Pending Approval'
  );

  const resolveReq = (row: RemoteServiceRequest, decision: 'Approved' | 'Rejected') => {
    const actionLabel = decision === 'Approved' ? 'Approve & Apply' : 'Reject';
    Alert.alert(
      `${actionLabel}?`,
      `${row.memberKey} (${row.payload.number})\n\n${row.payload.details}`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: actionLabel,
          style: decision === 'Rejected' ? 'destructive' : 'default',
          onPress: async () => {
            setResolvingId(row.id);
            try {
              await resolveProfileChangeRequest(row, decision);
              await loadAdminLists();
              Alert.alert(
                decision === 'Approved' ? 'Approved & Applied' : 'Request Rejected',
                decision === 'Approved'
                  ? `Updated ${row.memberKey} in the database and synced changes.`
                  : `Marked ${row.payload.number} as Rejected.`
              );
            } catch (e: any) {
              Alert.alert('Action failed', e?.message || 'Please check your internet connection.');
            } finally {
              setResolvingId(null);
            }
          },
        },
      ]
    );
  };

  const adjust = async (delta: number) => {
    if (!memberId.trim()) return Alert.alert('Member ID needed', 'Enter a membership ID, e.g. MYH-XXX-0000.');
    setAdjusting(true);
    try {
      const m = await findMemberById(memberId);
      if (!m) return Alert.alert('Not found', `No member with ID ${memberId.toUpperCase()}.`);
      const next = await addLedgerEntry(m, delta, 'Admin Adjustment', `Admin adjustment (${delta > 0 ? '+' : ''}${delta}) via My Holidayz app`);
      setLookup({ ...m, remaining_nights: next });
      Alert.alert('Balance updated', `${m.membership_id}: ${next} night(s) remaining. Logged in the entitlement ledger.`);
      refresh();
    } catch (e: any) {
      Alert.alert('Failed', e?.message || 'Please try again.');
    } finally {
      setAdjusting(false);
    }
  };

  const checkQrToken = async (raw: string) => {
    const clean = raw.trim();
    if (!clean) return Alert.alert('QR token required', 'Scan a member QR code or paste a MYHZ-VERIFY token.');
    setQrInput(clean);
    setVerifyingQr(true);
    setQrSearched(true);
    try {
      const res = await verifyMemberQr(clean);
      setQrResult(res);
    } catch (e: any) {
      setQrResult(null);
      Alert.alert('Verification error', e?.message || 'Could not reach verification server.');
    } finally {
      setVerifyingQr(false);
    }
  };

  const openScanner = async () => {
    if (!camPerm?.granted) {
      const res = await requestCamPerm();
      if (!res.granted) {
        return Alert.alert('Camera permission needed', 'Allow camera access to scan digital membership QR codes.');
      }
    }
    setQrSearched(false);
    setQrResult(null);
    setScannerOpen(true);
  };

  const createAdminPayment = async () => {
    const cleanId = payMemberId.trim().toUpperCase();
    const amt = Math.round(Number(payAmount.replace(/[^\d.]/g, '')) || 0);
    if (!cleanId) return Alert.alert('Member ID needed', 'Enter the membership ID, e.g. MYH-XXX-0000.');
    if (payTitle.trim().length < 3) return Alert.alert('Title needed', 'Enter a short description for the charge.');
    if (amt <= 0) return Alert.alert('Valid amount needed', 'Enter an amount in INR greater than ₹0.');
    setSavingAdminPay(true);
    try {
      const m = await findMemberById(cleanId);
      if (!m) return Alert.alert('Not found', `No member found with ID ${cleanId}.`);
      const p: Payment = {
        id: uid(),
        title: payTitle.trim(),
        kind: payKind,
        amount: amt,
        status: 'Pending',
        reference: payRef.trim() || undefined,
      };
      await adminSavePayment(m.membership_id, p);
      await loadAdminLists();
      setPayTitle('');
      setPayAmount('');
      setPayRef('');
      Alert.alert('Payment request created', `${inr(amt)} added to ${m.membership_id} (${m.name}). The member can now pay in Payments.`);
    } catch (e: any) {
      Alert.alert('Failed', e?.message || 'Could not save payment request.');
    } finally {
      setSavingAdminPay(false);
    }
  };

  const updateAdminPaymentStatus = async (row: RemotePaymentRow, status: Payment['status']) => {
    setSavingAdminPay(true);
    try {
      await adminSavePayment(row.memberKey, {
        ...row.payload,
        status,
        paidAt: status === 'Paid' ? row.payload.paidAt || new Date().toISOString() : row.payload.paidAt,
      });
      await loadAdminLists();
    } catch (e: any) {
      Alert.alert('Update failed', e?.message || 'Could not update payment status.');
    } finally {
      setSavingAdminPay(false);
    }
  };

  const sectionLabel =
    section === 'Bookings'
      ? `Bookings (${pending})`
      : section === 'Tickets'
        ? `Tickets (${openTicketsCount})`
        : section === 'Family'
          ? `Family (${pendingFamilyCount})`
          : section === 'Members'
            ? `Members (${adminMembers.length})`
            : section === 'CMS'
              ? 'CMS'
              : section === 'Reports'
                ? 'Reports'
                : section === 'Profile Changes'
                  ? `Profile (${pendingProfCount})`
                  : section === 'Verify QR'
                    ? 'Verify QR'
                    : `Payments (${adminPayments.length})`;

  return (
    <Screen title="Admin Operations" subtitle="Reservation desk" onRefresh={handleRefresh} refreshing={refreshing || loadingReqs || loadingPayments}>
      <Notice text="Staff operations: Bookings, Tickets, Members, Approvals, QR Scanner, Payments, CMS and Reports." />
      <View style={S.row}>
        <Stat label="Members" value={adminMembers.length} color={C.primary} onPress={() => setSection('Members')} />
        <Stat label="Pending stays" value={pending} color={C.amber} onPress={() => setSection('Bookings')} />
        <Stat label="Open tickets" value={openTicketsCount} color={openTicketsCount ? C.amber : C.primary} onPress={() => setSection('Tickets')} />
      </View>

      <ChipRow
        scroll={false}
        options={[
          `Bookings (${pending})`,
          `Tickets (${openTicketsCount})`,
          `Family (${pendingFamilyCount})`,
          `Members (${adminMembers.length})`,
          `Profile (${pendingProfCount})`,
          `Payments (${adminPayments.length})`,
          'Verify QR',
          'CMS',
          'Reports',
        ]}
        value={sectionLabel}
        onChange={(v) =>
          setSection(
            v.startsWith('Tickets')
              ? 'Tickets'
              : v.startsWith('Family')
                ? 'Family'
                : v.startsWith('Members')
                  ? 'Members'
                  : v.startsWith('Profile')
                    ? 'Profile Changes'
                    : v.startsWith('Verify')
                      ? 'Verify QR'
                      : v.startsWith('Payments')
                        ? 'Payments'
                        : v === 'CMS'
                          ? 'CMS'
                          : v === 'Reports'
                            ? 'Reports'
                            : 'Bookings'
          )
        }
      />

      {section === 'Members' ? (
        <AdminMembersSection members={adminMembers} onChanged={loadAdminLists} />
      ) : section === 'CMS' ? (
        <AdminCmsSection onChanged={refreshCms} />
      ) : section === 'Reports' ? (
        <AdminReportsSection members={adminMembers} bookings={bookings} payments={adminPayments} />
      ) : section === 'Tickets' ? (
        <>
          <Text style={S.h2}>Support tickets</Text>
          <ChipRow options={['Open', 'All']} value={ticketFilter} onChange={(v) => setTicketFilter(v as 'Open' | 'All')} scroll={false} />
          {visibleTickets.length === 0 ? (
            <Empty title="No support tickets" body="Customer support tickets submitted from the app will appear here." />
          ) : (
            visibleTickets.map((row) => <AdminTicketCard key={row.id} row={row} onChanged={loadAdminLists} />)
          )}
        </>
      ) : section === 'Family' ? (
        <>
          <Text style={S.h2}>Family & co-applicant approvals</Text>
          <ChipRow options={['Pending', 'All']} value={familyFilter} onChange={(v) => setFamilyFilter(v as 'Pending' | 'All')} scroll={false} />
          {visibleFamily.length === 0 ? (
            <Empty title="No family requests" body="Family members and co-applicants awaiting approval will appear here." />
          ) : (
            visibleFamily.map((row) => <AdminFamilyCard key={row.id} row={row} onChanged={loadAdminLists} />)
          )}
        </>
      ) : section === 'Verify QR' ? (
        <>
          <Text style={S.h2}>Staff QR Verification</Text>
          <Card style={{ gap: 10 }}>
            <Text style={S.small}>Scan the rotating QR code on a member’s Digital Membership Card to confirm identity, category and active status at check-in.</Text>
            {scannerOpen ? (
              <View style={{ gap: 8 }}>
                <View style={{ height: 260, borderRadius: 14, overflow: 'hidden', backgroundColor: '#111827' }}>
                  <CameraView
                    style={{ flex: 1 }}
                    facing="back"
                    barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
                    onBarcodeScanned={(res) => {
                      if (!verifyingQr && res?.data) {
                        setScannerOpen(false);
                        void checkQrToken(res.data);
                      }
                    }}
                  />
                </View>
                <Button title="Close camera" variant="outline" onPress={() => setScannerOpen(false)} />
              </View>
            ) : (
              <Button title="Scan member QR code" icon={ICONS.qr} onPress={() => void openScanner()} />
            )}
            <Field
              label="OR VERIFY TOKEN MANUALLY"
              value={qrInput}
              onChangeText={setQrInput}
              placeholder="Paste MYHZ-VERIFY:... or 24-char token"
              autoCapitalize="none"
            />
            <Button title="Verify token" variant="secondary" loading={verifyingQr} onPress={() => void checkQrToken(qrInput)} />
          </Card>

          {qrResult ? (
            <Card style={{ gap: 6, borderColor: qrResult.status === 'Active' ? C.primaryBorder : C.accent }}>
              <View style={S.between}>
                <Text style={S.h3}>Verification result</Text>
                <Badge text={qrResult.status} tone={qrResult.status === 'Active' ? 'green' : 'red'} />
              </View>
              <KV k="Member name" v={qrResult.name} bold />
              <KV k="Membership ID" v={qrResult.membership_id} />
              <KV k="Plan / Category" v={qrResult.plan_name} />
              <KV k="Valid until" v={fmtDate(qrResult.end_date)} />
            </Card>
          ) : qrSearched && !verifyingQr ? (
            <Notice tone="red" text="Invalid, unknown, or expired QR token. Ask the member to refresh their digital card." />
          ) : null}
        </>
      ) : section === 'Payments' ? (
        <>
          <Text style={S.h2}>Create payment request</Text>
          <Card style={{ gap: 10 }}>
            <Field label="MEMBERSHIP ID" value={payMemberId} onChangeText={setPayMemberId} placeholder="e.g. MYH-RD5-1001" autoCapitalize="characters" />
            <Text style={S.label}>CHARGE TYPE</Text>
            <ChipRow options={PAYMENT_KINDS} value={payKind} onChange={(v) => setPayKind(v as Payment['kind'])} />
            <Field label="DESCRIPTION" value={payTitle} onChangeText={setPayTitle} placeholder="e.g. Renewal charges / Room upgrade" />
            <View style={S.row}>
              <View style={{ flex: 1 }}>
                <Field label="AMOUNT (INR)" value={payAmount} onChangeText={setPayAmount} placeholder="5000" keyboardType="number-pad" />
              </View>
              <View style={{ flex: 1 }}>
                <Field label="REFERENCE (OPTIONAL)" value={payRef} onChangeText={setPayRef} placeholder="MYH-BK-..." />
              </View>
            </View>
            <Button title="Send payment request to member" loading={savingAdminPay} onPress={() => void createAdminPayment()} />
          </Card>

          <Text style={S.h2}>Member payments & refunds</Text>
          {adminPayments.length === 0 ? (
            <Empty title="No recorded payments yet" body="Payments initiated by members or created by staff will appear here." />
          ) : (
            adminPayments.map((row) => {
              const p = row.payload;
              return (
                <Card key={row.id} style={{ gap: 6 }}>
                  <View style={S.between}>
                    <Text style={[S.small, { fontWeight: '800', color: C.primary }]}>
                      {row.memberKey} · {p.kind}
                    </Text>
                    <Badge text={p.status} tone={statusTone(p.status)} />
                  </View>
                  <Text style={S.h3}>{p.title}</Text>
                  <KV k="Amount" v={p.amount > 0 ? inr(p.amount) : 'Pending quote'} bold />
                  {p.reference ? <KV k="Reference" v={p.reference} /> : null}
                  {p.razorpayPaymentId ? <KV k="Razorpay ID" v={p.razorpayPaymentId} /> : null}
                  {p.paidAt ? <KV k="Paid on" v={fmtDate(p.paidAt.slice(0, 10))} /> : null}
                  {p.status === 'Pending' ? (
                    <View style={S.row}>
                      <Button title="Mark Paid" small disabled={savingAdminPay} onPress={() => void updateAdminPaymentStatus(row, 'Paid')} style={{ flex: 1 }} />
                      <Button title="Mark Failed" variant="danger" small disabled={savingAdminPay} onPress={() => void updateAdminPaymentStatus(row, 'Failed')} style={{ flex: 1 }} />
                    </View>
                  ) : p.status === 'Paid' ? (
                    <View style={S.row}>
                      <Button title="Initiate Refund" variant="outline" small disabled={savingAdminPay} onPress={() => void updateAdminPaymentStatus(row, 'Refund Initiated')} style={{ flex: 1 }} />
                      <Button title="Mark Refunded" variant="secondary" small disabled={savingAdminPay} onPress={() => void updateAdminPaymentStatus(row, 'Refunded')} style={{ flex: 1 }} />
                    </View>
                  ) : p.status === 'Refund Initiated' ? (
                    <Button title="Mark Refunded" variant="secondary" small disabled={savingAdminPay} onPress={() => void updateAdminPaymentStatus(row, 'Refunded')} />
                  ) : null}
                </Card>
              );
            })
          )}
        </>
      ) : section === 'Profile Changes' ? (
        <>
          <Text style={S.h2}>Profile change requests</Text>
          <ChipRow options={['Pending', 'All']} value={profFilter} onChange={(v) => setProfFilter(v as 'Pending' | 'All')} scroll={false} />
          {visibleProfileReqs.length === 0 ? (
            <Empty title="No profile change requests" body="Submitted member profile changes awaiting approval will appear here." />
          ) : (
            visibleProfileReqs.map((row) => {
              const isPending = row.payload.status === 'Submitted' || row.payload.status === 'In Progress';
              return (
                <Card key={row.id} style={{ gap: 8 }}>
                  <View style={S.between}>
                    <Text style={[S.small, { fontWeight: '800', color: C.primary }]}>
                      {row.memberKey} · {row.payload.number}
                    </Text>
                    <Badge text={row.payload.status} tone={statusTone(row.payload.status)} />
                  </View>
                  <Text style={S.body}>{row.payload.details}</Text>
                  <Text style={S.small}>Submitted {fmtDate(row.payload.createdAt.slice(0, 10))}</Text>
                  {isPending && (
                    <View style={S.row}>
                      <Button
                        title="Approve & Apply"
                        small
                        loading={resolvingId === row.id}
                        onPress={() => resolveReq(row, 'Approved')}
                        style={{ flex: 2 }}
                      />
                      <Button
                        title="Reject"
                        variant="danger"
                        small
                        disabled={resolvingId === row.id}
                        onPress={() => resolveReq(row, 'Rejected')}
                        style={{ flex: 1 }}
                      />
                    </View>
                  )}
                </Card>
              );
            })
          )}
        </>
      ) : (
        <>
          <Card style={{ gap: 10 }}>
            <Text style={S.h3}>Entitlement adjustment</Text>
            <Field value={memberId} onChangeText={setMemberId} placeholder="Membership ID (e.g. MYH-XXX-0000)" autoCapitalize="characters" />
            <View style={S.row}>
              <Button title="−1 night" variant="danger" onPress={() => adjust(-1)} loading={adjusting} style={{ flex: 1 }} />
              <Button title="+1 night" onPress={() => adjust(1)} loading={adjusting} style={{ flex: 1 }} />
            </View>
            {lookup ? <Text style={S.small}>{lookup.name} · {lookup.remaining_nights} night(s) remaining</Text> : null}
          </Card>

          <Text style={S.h2}>Reservation queue</Text>
          <ChipRow
            options={FILTERS.map((f) => {
              const cnt =
                f === 'All'
                  ? bookings.length
                  : f === 'Pending'
                    ? bookings.filter((b) => PENDING_STATUSES.includes(b.status)).length
                    : bookings.filter((b) => b.status === f).length;
              return `${f} (${cnt})`;
            })}
            value={`${filter} (${
              filter === 'All'
                ? bookings.length
                : filter === 'Pending'
                  ? bookings.filter((b) => PENDING_STATUSES.includes(b.status)).length
                  : bookings.filter((b) => b.status === filter).length
            })`}
            onChange={(v) => setFilter(v.replace(/\s*\(\d+\)$/, ''))}
          />
          {list.length === 0 ? <Empty title="No bookings in this queue" /> : list.map((b) => <AdminBookingCard key={b.id} b={b} onChanged={handleRefresh} />)}
        </>
      )}
    </Screen>
  );
}

function AdminBookingCard({ b, onChanged }: { b: Booking; onChanged: () => Promise<void> | void }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [verified, setVerified] = useState<MemberRow | null | 'none'>(null);

  const setStatus = async (status: BookingStatus, extra: Partial<Booking> = {}) => {
    setBusy(true);
    try {
      const { error } = await updateBookingStatus(b.id, status, extra);
      if (error) throw new Error(error.message);
      try {
        const msg = await syncBookingEntitlement(b, status);
        if (msg) Alert.alert('Entitlement updated', msg);
      } catch (e: any) {
        Alert.alert('Status saved, but the night balance was not updated', `${e?.message || 'Unknown error'}. Adjust it manually below.`);
      }
      void sendTransactionalEmail({
        to: b.member_email,
        kind: 'booking-status',
        data: {
          reference: b.reference_number,
          status,
          voucherNumber: extra.voucher_number || b.voucher_number,
          resortName: b.resort_name,
          checkIn: b.check_in,
          checkOut: b.check_out,
          nights: b.nights,
        },
      });
      await onChanged();
      setOpen(false);
      return true;
    } catch (e: any) {
      Alert.alert('Update failed', e?.message || 'Please try again.');
      return false;
    } finally {
      setBusy(false);
    }
  };

  const verify = async () => {
    setBusy(true);
    try {
      const m = await findMemberById(b.member_id);
      setVerified(m || 'none');
    } catch (e: any) {
      Alert.alert('Lookup failed', e?.message || 'Check your internet connection.');
    } finally {
      setBusy(false);
    }
  };

  const confirm = async () => {
    const voucher = `MYH-VOU-${Math.floor(10000 + Math.random() * 90000)}`;
    if (await setStatus('Confirmed', { voucher_number: voucher })) Alert.alert('Voucher issued', `${b.reference_number} confirmed with voucher ${voucher}.`);
  };

  const reject = () =>
    Alert.alert('Reject request?', `${b.reference_number} will be marked Rejected.`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Reject', style: 'destructive', onPress: () => setStatus('Rejected') },
    ]);

  return (
    <Card>
      <View style={S.between}>
        <Text style={[S.small, { fontWeight: '800', color: C.primary }]}>{b.reference_number}</Text>
        <Badge text={b.status} tone={statusTone(b.status)} />
      </View>
      <Text style={S.h3}>{b.resort_name}</Text>
      <Text style={S.small}>
        {b.member_name} ({b.member_id}) · {fmtDate(b.check_in)} – {fmtDate(b.check_out)} · {b.nights} night(s)
      </Text>
      <Text style={S.small}>
        {b.adults}A {b.children}C · {b.room_category}
      </Text>
      {b.voucher_number ? <Text style={[S.small, { color: C.primary, fontWeight: '800' }]}>Voucher {b.voucher_number}</Text> : null}
      <View style={S.row}>
        <Button title="Verify member" variant="outline" small onPress={verify} loading={busy} style={{ flex: 1 }} />
        <Button title={open ? 'Hide' : 'Manage'} variant="secondary" small onPress={() => setOpen((v) => !v)} style={{ flex: 1 }} />
      </View>
      {verified === 'none' ? <Notice tone="red" text={`No member record found for ${b.member_id}.`} /> : null}
      {verified && verified !== 'none' ? (
        <View style={{ backgroundColor: '#F9FAFB', borderRadius: 12, padding: 10 }}>
          <KV k="Membership status" v={cardStatus(verified)} bold />
          <KV k="Plan" v={verified.plan_name} />
          <KV k="Remaining nights" v={verified.remaining_nights} />
          <KV k="Valid until" v={fmtDate(verified.end_date)} />
          {verified.remaining_nights < b.nights ? <Text style={[S.small, { color: C.accent }]}>Insufficient nights for this stay.</Text> : null}
        </View>
      ) : null}
      {open && (
        <View style={{ gap: 8, marginTop: 4 }}>
          <Text style={S.label}>SET STATUS</Text>
          <View style={S.wrap}>
            {BOOKING_STATUSES.map((s) => (
              <Chip key={s} label={s} active={b.status === s} onPress={() => (s === 'Confirmed' ? confirm() : setStatus(s))} />
            ))}
          </View>
          {b.status !== 'Confirmed' && (
            <View style={S.row}>
              <Button title="Confirm & issue voucher" onPress={confirm} loading={busy} small style={{ flex: 2 }} />
              <Button title="Reject" variant="danger" onPress={reject} small style={{ flex: 1 }} />
            </View>
          )}
        </View>
      )}
    </Card>
  );
}

function AdminTicketCard({ row, onChanged }: { row: RemoteTicketRow; onChanged: () => Promise<void> }) {
  const t = row.payload;
  const [open, setOpen] = useState(false);
  const [reply, setReply] = useState('');
  const [busy, setBusy] = useState(false);

  const cloudAttachments = (t.attachments || []).filter((a) => /^https?:\/\//i.test(a.uri));
  const localOnlyCount = (t.attachments?.length || 0) - cloudAttachments.length;

  const setStatus = async (status: TicketStatus) => {
    setBusy(true);
    try {
      await adminSaveTicket(row.memberKey, { ...t, status });
      await onChanged();
    } catch (e: any) {
      Alert.alert('Update failed', e?.message || 'Could not update ticket status.');
    } finally {
      setBusy(false);
    }
  };

  const sendReply = async () => {
    if (!reply.trim()) return Alert.alert('Reply needed', 'Enter your response to the member.');
    setBusy(true);
    try {
      const nextStatus: TicketStatus = t.status === 'Open' ? 'In Progress' : t.status;
      await adminSaveTicket(row.memberKey, {
        ...t,
        status: nextStatus,
        updates: [...t.updates, { at: new Date().toISOString(), by: 'My Holidayz Support', text: reply.trim() }],
      });
      setReply('');
      await onChanged();
      Alert.alert('Reply sent', `Saved response to ${t.number}.`);
    } catch (e: any) {
      Alert.alert('Failed', e?.message || 'Could not send reply.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card style={{ gap: 8 }}>
      <View style={S.between}>
        <Text style={[S.small, { fontWeight: '800', color: C.primary }]}>
          {row.memberKey} · {t.number} · {t.category}
        </Text>
        <Badge text={t.status} tone={statusTone(t.status)} />
      </View>
      <Text style={S.h3}>{t.subject}</Text>
      {t.bookingRef ? <Text style={S.small}>Booking ref: {t.bookingRef}</Text> : null}
      <Text style={S.body}>{t.description}</Text>

      {cloudAttachments.length > 0 ? (
        <View style={[S.wrap, { gap: 8 }]}>
          {cloudAttachments.map((att, i) => (
            <Image key={`${att.uri}-${i}`} source={{ uri: att.uri }} style={{ width: 84, height: 84, borderRadius: 10, borderWidth: 1, borderColor: C.border }} />
          ))}
        </View>
      ) : null}
      {localOnlyCount > 0 ? (
        <Text style={S.small}>{localOnlyCount} attachment(s) saved before cloud storage was enabled.</Text>
      ) : null}

      <Button title={open ? 'Hide thread & reply' : `Reply / manage (${t.updates.length})`} variant="secondary" small onPress={() => setOpen((v) => !v)} />

      {open ? (
        <View style={{ gap: 8, marginTop: 4 }}>
          {t.updates.map((u, idx) => (
            <View key={idx} style={{ backgroundColor: '#F9FAFB', borderRadius: 10, padding: 8, borderWidth: 1, borderColor: C.border }}>
              <Text style={[S.small, { fontWeight: '800' }]}>
                {u.by} · {fmtDate(u.at.slice(0, 10))}
              </Text>
              <Text style={S.body}>{u.text}</Text>
            </View>
          ))}
          <Text style={S.label}>STATUS</Text>
          <View style={S.wrap}>
            {TICKET_STATUSES.map((s) => (
              <Chip key={s} label={s} active={t.status === s} onPress={() => void setStatus(s)} />
            ))}
          </View>
          <Field label="STAFF REPLY" value={reply} onChangeText={setReply} placeholder="Write a response to the member…" multiline />
          <Button title="Send reply" loading={busy} small onPress={() => void sendReply()} />
        </View>
      ) : null}
    </Card>
  );
}

function AdminFamilyCard({ row, onChanged }: { row: RemoteFamilyRow; onChanged: () => Promise<void> }) {
  const f = row.payload;
  const [busy, setBusy] = useState(false);
  const hasCloudDoc = !!f.idDocumentUri && /^https?:\/\//i.test(f.idDocumentUri);

  const decide = (decision: 'Approved' | 'Rejected') => {
    Alert.alert(`${decision === 'Approved' ? 'Approve' : 'Reject'} ${f.name}?`, `${row.memberKey} · ${f.kind} (${f.relation})`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: decision,
        style: decision === 'Rejected' ? 'destructive' : 'default',
        onPress: async () => {
          setBusy(true);
          try {
            await adminSaveFamilyMember(row.memberKey, { ...f, status: decision });
            await onChanged();
          } catch (e: any) {
            Alert.alert('Update failed', e?.message || 'Could not update family approval.');
          } finally {
            setBusy(false);
          }
        },
      },
    ]);
  };

  return (
    <Card style={{ gap: 8 }}>
      <View style={S.between}>
        <Text style={[S.small, { fontWeight: '800', color: C.primary }]}>
          {row.memberKey} · {f.kind}
        </Text>
        <Badge text={f.status} tone={statusTone(f.status)} />
      </View>
      <Text style={S.h3}>{f.name}</Text>
      <Text style={S.small}>
        {f.relation}
        {f.dob ? ` · DOB ${fmtDate(f.dob)}` : ''}
        {f.phone ? ` · ${f.phone}` : ''}
      </Text>
      {f.idDocument ? <KV k="ID document" v={f.idDocument} /> : null}
      {hasCloudDoc ? (
        <Image source={{ uri: f.idDocumentUri }} style={{ width: '100%', height: 150, borderRadius: 10, borderWidth: 1, borderColor: C.border }} resizeMode="cover" />
      ) : f.idDocumentUri ? (
        <Text style={S.small}>ID image attached before cloud storage was enabled.</Text>
      ) : null}
      {f.status === 'Pending Approval' ? (
        <View style={S.row}>
          <Button title="Approve" small loading={busy} onPress={() => decide('Approved')} style={{ flex: 2 }} />
          <Button title="Reject" variant="danger" small disabled={busy} onPress={() => decide('Rejected')} style={{ flex: 1 }} />
        </View>
      ) : null}
    </Card>
  );
}

function AdminMembersSection({ members, onChanged }: { members: MemberRow[]; onChanged: () => Promise<void> }) {
  const [search, setSearch] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [planName, setPlanName] = useState(EXPO_PLANS[2].name);
  const [pin, setPin] = useState('');
  const [busy, setBusy] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const q = search.trim().toLowerCase();
  const filtered = members.filter(
    (m) =>
      !q ||
      [m.membership_id, m.name, m.email, m.phone, m.plan_name].some((v) => (v || '').toLowerCase().includes(q))
  );

  const createMember = async () => {
    if (name.trim().length < 3) return Alert.alert('Name needed', 'Enter member full name.');
    if (!isValidEmail(email)) return Alert.alert('Email needed', 'Enter a valid email address.');
    const cleanPhone = last10(phone);
    if (cleanPhone.length < 10) return Alert.alert('Mobile needed', 'Enter a valid 10-digit mobile number.');
    const meta = DB_PLAN_MAP[planName] || DB_PLAN_MAP['Purple Membership (5 Years)'];
    setBusy(true);
    try {
      const created = await adminCreateMember({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: `+91 ${cleanPhone.slice(0, 5)} ${cleanPhone.slice(5)}`,
        planId: meta.dbPlanId,
        planName: meta.planName,
        tierColor: meta.tierColor,
        pin: digits(pin).length === 6 ? digits(pin) : undefined,
        annualNights: 7,
      });
      await onChanged();
      setShowAdd(false);
      setName('');
      setEmail('');
      setPhone('');
      setPin('');
      Alert.alert('Member created', `${created.membership_id} (${created.name})\nPlan: ${created.plan_name}\nPIN: ${created.pin || 'Assigned'}`);
    } catch (e: any) {
      Alert.alert('Creation failed', e?.message || 'Ensure supabase_phase2_features.sql is executed in Supabase.');
    } finally {
      setBusy(false);
    }
  };

  const applyUpdate = async (m: MemberRow, patch: { status?: string; planKey?: string; renewYears?: number }) => {
    setBusy(true);
    try {
      let nextPlan = patch.planKey ? DB_PLAN_MAP[patch.planKey] : undefined;
      let nextEnd: string | undefined;
      if (patch.renewYears) {
        const base = m.end_date > todayISO() ? m.end_date : todayISO();
        const [y, mo, d] = base.split('-').map(Number);
        nextEnd = `${y + patch.renewYears}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      }
      await adminUpdateMember({
        membershipId: m.membership_id,
        status: patch.status,
        planId: nextPlan?.dbPlanId,
        planName: nextPlan?.planName,
        tierColor: nextPlan?.tierColor,
        endDate: nextEnd,
      });
      await onChanged();
      Alert.alert('Member updated', `${m.membership_id} updated successfully.`);
    } catch (e: any) {
      Alert.alert('Update failed', e?.message || 'Ensure supabase_phase2_features.sql is executed in Supabase.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <View style={S.between}>
        <Text style={S.h2}>Members ({filtered.length})</Text>
        <Button title={showAdd ? 'Close form' : '+ Add member'} small variant={showAdd ? 'outline' : 'primary'} onPress={() => setShowAdd((v) => !v)} />
      </View>

      {showAdd ? (
        <Card style={{ gap: 10 }}>
          <Text style={S.h3}>Create new membership</Text>
          <Field label="FULL NAME *" value={name} onChangeText={setName} />
          <Field label="EMAIL *" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
          <Field label="MOBILE NUMBER *" value={phone} onChangeText={setPhone} keyboardType="phone-pad" placeholder="98XXXXXXXX" />
          <Text style={S.label}>MEMBERSHIP PLAN</Text>
          <ChipRow options={EXPO_PLANS.map((p) => p.name)} value={planName} onChange={setPlanName} />
          <Field label="LOGIN PIN (OPTIONAL, 6 DIGITS)" value={pin} onChangeText={(v) => setPin(digits(v).slice(0, 6))} keyboardType="number-pad" maxLength={6} placeholder="Auto-generated if blank" />
          <Button title="Create & credit 7 nights" loading={busy} onPress={() => void createMember()} />
        </Card>
      ) : null}

      <Field value={search} onChangeText={setSearch} placeholder={`${ICONS.search} Search by ID, name, phone, email…`} />

      {filtered.length === 0 ? (
        <Empty title="No matching members" />
      ) : (
        filtered.slice(0, 50).map((m) => {
          const st = cardStatus(m);
          const open = expandedId === m.id;
          return (
            <Card key={m.id} style={{ gap: 6 }}>
              <View style={S.between}>
                <Text style={[S.small, { fontWeight: '800', color: C.primary }]}>
                  {m.membership_id} · {m.role.toUpperCase()}
                </Text>
                <Badge text={st} tone={statusTone(st)} />
              </View>
              <Text style={S.h3}>{m.name}</Text>
              <Text style={S.small}>
                {m.plan_name} · {m.remaining_nights}/{m.annual_nights} nights · Expires {fmtDate(m.end_date)}
              </Text>
              <Text style={S.small}>
                {m.phone} · {m.email}
              </Text>
              {m.role === 'member' ? (
                <Button title={open ? 'Hide actions' : 'Manage member'} variant="secondary" small onPress={() => setExpandedId(open ? null : m.id)} />
              ) : null}
              {open ? (
                <View style={{ gap: 8, marginTop: 4 }}>
                  <View style={S.row}>
                    <Button
                      title={m.status === 'Suspended' ? 'Reactivate' : 'Suspend'}
                      variant={m.status === 'Suspended' ? 'primary' : 'danger'}
                      small
                      disabled={busy}
                      onPress={() => void applyUpdate(m, { status: m.status === 'Suspended' ? 'Active' : 'Suspended' })}
                      style={{ flex: 1 }}
                    />
                    <Button title="Renew +5Y" variant="outline" small disabled={busy} onPress={() => void applyUpdate(m, { renewYears: 5 })} style={{ flex: 1 }} />
                    <Button title="Renew +10Y" variant="outline" small disabled={busy} onPress={() => void applyUpdate(m, { renewYears: 10 })} style={{ flex: 1 }} />
                  </View>
                  <Text style={S.label}>UPGRADE / SWITCH PLAN</Text>
                  <View style={S.wrap}>
                    {EXPO_PLANS.map((p) => (
                      <Chip key={p.id} label={p.name} active={m.plan_name === p.name} onPress={() => void applyUpdate(m, { planKey: p.name })} />
                    ))}
                  </View>
                </View>
              ) : null}
            </Card>
          );
        })
      )}
    </>
  );
}

function AdminCmsSection({ onChanged }: { onChanged: () => Promise<void> }) {
  const { memberKey } = useApp();
  const [kind, setKind] = useState<'Announcements' | 'Offers' | 'Destinations' | 'Resorts'>('Announcements');
  const [anns, setAnns] = useState<CmsAnnouncement[]>([]);
  const [offs, setOffs] = useState<CmsOffer[]>([]);
  const [dests, setDests] = useState<CmsDestination[]>([]);
  const [ress, setRess] = useState<CmsResort[]>([]);
  const [title, setTitle] = useState('');
  const [sub, setSub] = useState('');
  const [extra, setExtra] = useState('');
  const [imgUri, setImgUri] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const [a, o, d, r] = await Promise.all([
      fetchCmsItems<CmsAnnouncement>('app_cms_announcements'),
      fetchCmsItems<CmsOffer>('app_cms_offers'),
      fetchCmsItems<CmsDestination>('app_cms_destinations'),
      fetchCmsItems<CmsResort>('app_cms_resorts'),
    ]);
    setAnns(a);
    setOffs(o);
    setDests(d);
    setRess(r);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const pickImage = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (perm.status !== 'granted') return Alert.alert('Permission needed', 'Allow photo library access to upload a CMS image.');
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.7 });
    if (!res.canceled && res.assets[0]) setImgUri(res.assets[0].uri);
  };

  const addItem = async () => {
    if (title.trim().length < 3 || sub.trim().length < 3) {
      return Alert.alert('Details required', 'Enter both title/name and description.');
    }
    setBusy(true);
    try {
      const uploadedUrl = imgUri ? await uploadMemberImageBestEffort(imgUri, 'tickets', memberKey || 'ADMIN') : undefined;
      if (kind === 'Announcements') {
        await adminSaveCmsItem<CmsAnnouncement>('app_cms_announcements', { id: `ann-${uid()}`, title: title.trim(), body: sub.trim() });
      } else if (kind === 'Offers') {
        const end = addDays(todayISO(), 60);
        await adminSaveCmsItem<CmsOffer>('app_cms_offers', {
          id: `off-${uid()}`,
          title: title.trim(),
          type: 'Member Exclusive',
          imageUrl: uploadedUrl,
          description: sub.trim(),
          categories: extra.trim() || 'All Red & Purple members',
          validFrom: todayISO(),
          validTo: end,
          terms: ['Subject to availability at participating resorts'],
          redeem: 'Show your digital membership card or mention while booking.',
        });
      } else if (kind === 'Destinations') {
        const slug = title.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-');
        await adminSaveCmsItem<CmsDestination>('app_cms_destinations', {
          id: `${slug}-${uid().slice(-4)}`,
          name: title.trim(),
          country: extra.trim() || 'India',
          state: extra.trim() || 'India',
          scope: /india/i.test(extra || 'India') ? 'Domestic' : 'International',
          short: sub.trim(),
          overview: sub.trim(),
          bestTime: 'October to March',
          imageUrl: uploadedUrl,
        });
      } else {
        await adminSaveCmsItem<CmsResort>('app_cms_resorts', {
          id: `res-${uid()}`,
          name: title.trim(),
          destinationId: extra.trim().toLowerCase() || 'goa',
          location: sub.trim(),
          category: '4-Star Partner Resort',
          stars: 4,
          short: sub.trim(),
          overview: sub.trim(),
          imageUrl: uploadedUrl,
          eligiblePlans: 'All Red & Purple plans',
        });
      }
      setTitle('');
      setSub('');
      setExtra('');
      setImgUri('');
      await Promise.all([load(), onChanged()]);
      Alert.alert('Published', `${kind.slice(0, -1)} added live for all app users.`);
    } catch (e: any) {
      Alert.alert('Save failed', e?.message || 'Ensure supabase_phase2_features.sql is executed.');
    } finally {
      setBusy(false);
    }
  };

  const remove = async (table: 'app_cms_announcements' | 'app_cms_offers' | 'app_cms_destinations' | 'app_cms_resorts', id: string) => {
    setBusy(true);
    try {
      await adminDeleteCmsItem(table, id);
      await Promise.all([load(), onChanged()]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Text style={S.h2}>Content Management (Live CMS)</Text>
      <ChipRow options={['Announcements', 'Offers', 'Destinations', 'Resorts']} value={kind} onChange={(v) => setKind(v as typeof kind)} />

      <Card style={{ gap: 10 }}>
        <Text style={S.h3}>Add {kind.slice(0, -1)}</Text>
        <Field label={kind === 'Announcements' ? 'HEADLINE *' : 'NAME / TITLE *'} value={title} onChangeText={setTitle} />
        <Field label={kind === 'Resorts' ? 'LOCATION & SHORT SUMMARY *' : 'DESCRIPTION *'} value={sub} onChangeText={setSub} multiline />
        {kind !== 'Announcements' ? (
          <Field
            label={kind === 'Offers' ? 'ELIGIBLE MEMBERS' : kind === 'Destinations' ? 'COUNTRY' : 'DESTINATION ID (e.g. goa, coorg, bali)'}
            value={extra}
            onChangeText={setExtra}
          />
        ) : null}
        {kind !== 'Announcements' ? (
          <View style={S.row}>
            <Button title={imgUri ? 'Change image' : 'Upload banner photo'} variant="outline" small onPress={() => void pickImage()} style={{ flex: 1 }} />
            {imgUri ? <Button title="Clear" variant="ghost" small onPress={() => setImgUri('')} /> : null}
          </View>
        ) : null}
        <Button title={`Publish ${kind.slice(0, -1)}`} loading={busy} onPress={() => void addItem()} />
      </Card>

      {kind === 'Announcements' &&
        anns.map((a) => (
          <Card key={a.id} style={{ gap: 4 }}>
            <View style={S.between}>
              <Text style={[S.h3, { flex: 1 }]}>{a.title}</Text>
              <Button title="Delete" variant="danger" small disabled={busy} onPress={() => void remove('app_cms_announcements', a.id)} />
            </View>
            <Text style={S.body}>{a.body}</Text>
          </Card>
        ))}

      {kind === 'Offers' &&
        offs.map((o) => (
          <Card key={o.id} style={{ gap: 4 }}>
            <View style={S.between}>
              <Text style={[S.h3, { flex: 1 }]}>{o.title}</Text>
              <Button title="Delete" variant="danger" small disabled={busy} onPress={() => void remove('app_cms_offers', o.id)} />
            </View>
            <Text style={S.small}>{o.description}</Text>
          </Card>
        ))}

      {kind === 'Destinations' &&
        dests.map((d) => (
          <Card key={d.id} style={{ gap: 4 }}>
            <View style={S.between}>
              <Text style={[S.h3, { flex: 1 }]}>
                {d.name} ({d.country})
              </Text>
              <Button title="Delete" variant="danger" small disabled={busy} onPress={() => void remove('app_cms_destinations', d.id)} />
            </View>
            <Text style={S.small}>{d.short}</Text>
          </Card>
        ))}

      {kind === 'Resorts' &&
        ress.map((r) => (
          <Card key={r.id} style={{ gap: 4 }}>
            <View style={S.between}>
              <Text style={[S.h3, { flex: 1 }]}>
                {r.name} · {r.destinationId}
              </Text>
              <Button title="Delete" variant="danger" small disabled={busy} onPress={() => void remove('app_cms_resorts', r.id)} />
            </View>
            <Text style={S.small}>{r.location}</Text>
          </Card>
        ))}
    </>
  );
}

function AdminReportsSection({
  members,
  bookings,
  payments,
}: {
  members: MemberRow[];
  bookings: Booking[];
  payments: RemotePaymentRow[];
}) {
  const [busy, setBusy] = useState(false);
  const onlyMembers = members.filter((m) => m.role === 'member');
  const activeCount = onlyMembers.filter((m) => cardStatus(m) === 'Active').length;
  const expiredCount = onlyMembers.filter((m) => cardStatus(m) === 'Expired').length;
  const expiring90 = onlyMembers.filter((m) => {
    const days = (new Date(m.end_date).getTime() - Date.now()) / 86400000;
    return days >= 0 && days <= 90;
  }).length;
  const confirmedBk = bookings.filter((b) => b.status === 'Confirmed').length;
  const totalRevenue = payments.filter((p) => p.payload.status === 'Paid').reduce((s, p) => s + (p.payload.amount || 0), 0);

  const exportMembersPdf = async () => {
    setBusy(true);
    try {
      await downloadAdminReportPdf(
        'Members & Entitlement Report',
        ['Membership ID', 'Name', 'Plan', 'Status', 'Expiry', 'Nights Left'],
        onlyMembers.map((m) => [m.membership_id, m.name, m.plan_name, cardStatus(m), m.end_date, `${m.remaining_nights}/${m.annual_nights}`]),
        [`Total members: ${onlyMembers.length}`, `Active: ${activeCount} · Expired: ${expiredCount} · Expiring <= 90d: ${expiring90}`]
      );
    } finally {
      setBusy(false);
    }
  };

  const exportBookingsPdf = async () => {
    setBusy(true);
    try {
      await downloadAdminReportPdf(
        'Bookings & Utilization Report',
        ['Reference', 'Member ID', 'Resort', 'Dates', 'Nights', 'Status'],
        bookings.map((b) => [b.reference_number, b.member_id, b.resort_name, `${b.check_in} to ${b.check_out}`, b.nights, b.status]),
        [`Total bookings: ${bookings.length}`, `Confirmed: ${confirmedBk}`]
      );
    } finally {
      setBusy(false);
    }
  };

  const exportRevenueCsv = () => {
    const header = 'MemberID,Kind,Title,AmountINR,Status,PaidDate,RazorpayID';
    const lines = payments.map((p) =>
      [
        p.memberKey,
        p.payload.kind,
        `"${(p.payload.title || '').replace(/"/g, '""')}"`,
        p.payload.amount || 0,
        p.payload.status,
        p.payload.paidAt?.slice(0, 10) || '',
        p.payload.razorpayPaymentId || '',
      ].join(',')
    );
    void Share.share({ message: [header, ...lines].join('\n') });
  };

  return (
    <>
      <Text style={S.h2}>Operations & Revenue Summary</Text>
      <View style={S.row}>
        <Stat label="Active members" value={activeCount} color={C.primary} />
        <Stat label="Expiring 90d" value={expiring90} color={C.amber} />
        <Stat label="Paid revenue" value={inr(totalRevenue)} color={C.primary} />
      </View>
      <Card style={{ gap: 6 }}>
        <KV k="Total member accounts" v={onlyMembers.length} />
        <KV k="Expired memberships" v={expiredCount} />
        <KV k="Total bookings" v={bookings.length} />
        <KV k="Confirmed bookings" v={confirmedBk} />
        <KV k="Paid transactions" v={payments.filter((p) => p.payload.status === 'Paid').length} />
      </Card>
      <View style={{ gap: 8 }}>
        <Button title="Download Members Report PDF" icon={ICONS.download} loading={busy} onPress={() => void exportMembersPdf()} />
        <Button title="Download Bookings Report PDF" icon={ICONS.download} variant="secondary" loading={busy} onPress={() => void exportBookingsPdf()} />
        <Button title="Share Revenue CSV" icon={ICONS.share} variant="outline" onPress={exportRevenueCsv} />
      </View>
    </>
  );
}
