import React, { useMemo, useState } from 'react';
import { Image, RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useApp } from '../state/AppContext';
import { Badge, Button, Card, ChipRow, Empty, Header, ICONS, Notice, Progress, Section, Stat, statusTone } from '../components/ui';
import { C, S, tierOf } from '../theme';
import { LOGO } from '../data/catalog';
import { cardStatus, fmtDate, todayISO } from '../lib/api';
import { AppNotification, NotificationCategory, PENDING_STATUSES } from '../lib/types';
import { MemberCardFront } from './membership';

const initials = (name?: string) =>
  (name || 'Guest')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('');

export function HomeScreen(_: { params?: any }) {
  const { profile, member, isAdmin, ent, bookings, notifications, unread, navigate, setTab, refresh, refreshing, t, prefs, announcements, offers, destinations, resorts } = useApp();
  const tier = tierOf(member?.tier_color);
  const status = member ? cardStatus(member) : null;

  const upcoming = useMemo(() => {
    const today = todayISO();
    return bookings
      .filter((b) => (!member || b.member_id === member.membership_id) && b.check_out >= today && !['Cancelled', 'Rejected', 'Completed'].includes(b.status))
      .sort((a, b) => a.check_in.localeCompare(b.check_in))[0];
  }, [bookings, member]);

  const featured = useMemo(() => [...destinations].sort((a, b) => b.popularity - a.popularity).slice(0, 6), [destinations]);
  const recommended = useMemo(() => {
    const intl = member?.tier_color === 'purple';
    return resorts.filter((r) => intl || !r.eligiblePlans.startsWith('Purple')).slice(0, 5);
  }, [member, resorts]);

  const quick = [
    { icon: ICONS.card, label: t('viewCard'), onPress: () => (member ? navigate('MembershipCard') : navigate('LinkMembership')) },
    { icon: ICONS.calendar, label: t('bookHoliday'), onPress: () => navigate('Booking') },
    { icon: ICONS.explore, label: t('exploreDest'), onPress: () => setTab('explore') },
    { icon: ICONS.holidays, label: t('myBookings'), onPress: () => setTab('holidays') },
    { icon: ICONS.moon, label: t('holidayBalance'), onPress: () => (member ? navigate('Entitlements') : navigate('LinkMembership')) },
    { icon: ICONS.support, label: t('contactSupport'), onPress: () => navigate('Support') },
  ];

  return (
    <View style={S.screen}>
      <View style={st.top}>
        <TouchableOpacity onPress={() => setTab('profile')} style={st.avatar} accessibilityLabel="Open profile">
          {profile?.photoUri ? (
            <Image source={{ uri: profile.photoUri }} style={st.avatarImg} />
          ) : (
            <Text style={st.avatarText}>{initials(member?.name || profile?.name)}</Text>
          )}
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={st.welcome}>{t('welcome')},</Text>
          <Text style={st.name} numberOfLines={1}>
            {member?.name || profile?.name || 'Guest'}
          </Text>
        </View>
        <TouchableOpacity onPress={() => navigate('Notifications')} style={st.bell} accessibilityLabel="Notifications">
          <Text style={{ fontSize: 20 }}>{ICONS.bell}</Text>
          {unread > 0 ? (
            <View style={st.bellBadge}>
              <Text style={st.bellBadgeText}>{unread > 9 ? '9+' : unread}</Text>
            </View>
          ) : null}
        </TouchableOpacity>
      </View>

      <ScrollView style={S.flex} contentContainerStyle={[S.pad, { paddingBottom: 32, gap: 18 }]} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} colors={[C.primary]} />}>
        {isAdmin ? (
          <>
            <Card style={{ backgroundColor: '#0F172A', borderColor: '#1E293B', gap: 10 }}>
              <View style={S.between}>
                <Text style={[S.h2, { color: C.white }]}>{ICONS.admin} Admin Reservation Desk</Text>
                <Badge text="Staff" tone="green" />
              </View>
              <Text style={[S.small, { color: '#CBD5E1' }]}>
                Signed in as {member?.name || 'Admin'} ({member?.membership_id}). Manage member bookings, tickets, approvals, QR verification, payments, CMS and reports.
              </Text>
              <Button title="Open Full Admin Operations" onPress={() => navigate('Admin')} />
            </Card>

            <View style={S.row}>
              <Stat
                label="Pending stays"
                value={bookings.filter((b) => PENDING_STATUSES.includes(b.status)).length}
                color={C.amber}
                onPress={() => navigate('Admin', { section: 'Bookings' })}
              />
              <Stat
                label="Confirmed"
                value={bookings.filter((b) => b.status === 'Confirmed').length}
                color={C.primary}
                onPress={() => navigate('Admin', { section: 'Bookings' })}
              />
              <Stat
                label="Rejected"
                value={bookings.filter((b) => b.status === 'Rejected').length}
                color={C.accent}
                onPress={() => navigate('Admin', { section: 'Bookings' })}
              />
            </View>

            <Section title="Staff operations">
              <View style={st.grid}>
                {[
                  { icon: ICONS.holidays, label: 'Bookings Queue', sec: 'Bookings' },
                  { icon: ICONS.ticket, label: 'Support Tickets', sec: 'Tickets' },
                  { icon: ICONS.family, label: 'Family Approvals', sec: 'Family' },
                  { icon: ICONS.profile, label: 'Members', sec: 'Members' },
                  { icon: '✏️', label: 'Profile Requests', sec: 'Profile Changes' },
                  { icon: ICONS.pay, label: 'Payments & Refunds', sec: 'Payments' },
                  { icon: ICONS.qr, label: 'Verify Member QR', sec: 'Verify QR' },
                  { icon: ICONS.offer, label: 'Live CMS', sec: 'CMS' },
                  { icon: ICONS.doc, label: 'PDF / CSV Reports', sec: 'Reports' },
                ].map((tile) => (
                  <TouchableOpacity key={tile.sec} onPress={() => navigate('Admin', { section: tile.sec })} style={st.quick}>
                    <View style={st.quickIcon}>
                      <Text style={{ fontSize: 20 }}>{tile.icon}</Text>
                    </View>
                    <Text style={st.quickLabel} numberOfLines={2}>
                      {tile.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </Section>
          </>
        ) : (
          <>
            {member ? (
              <TouchableOpacity activeOpacity={0.9} onPress={() => navigate('MembershipCard')}>
                <MemberCardFront m={member} photoUri={prefs.showPhotoOnCard ? profile?.photoUri : undefined} hint={`Tap to view full card ${ICONS.chevron}`} />
              </TouchableOpacity>
            ) : (
              <Card style={{ borderColor: C.primaryBorder, borderWidth: 1.5 }}>
                <Text style={S.h2}>{t('noMembership')}</Text>
                <Text style={S.body}>Already a My Holidayz member? Link your membership to see your digital card, holiday balance and bookings. New here? Explore our membership plans.</Text>
                <View style={[S.row, { marginTop: 6 }]}>
                  <Button title="Link existing membership" onPress={() => navigate('LinkMembership')} style={{ flex: 1 }} small />
                  <Button title="Explore plans" variant="secondary" onPress={() => navigate('MembershipPlans')} style={{ flex: 1 }} small />
                </View>
              </Card>
            )}

            <Section title={t('quickActions')}>
              <View style={st.grid}>
                {quick.map((q) => (
                  <TouchableOpacity key={q.label} onPress={q.onPress} style={st.quick}>
                    <View style={st.quickIcon}>
                      <Text style={{ fontSize: 20 }}>{q.icon}</Text>
                    </View>
                    <Text style={st.quickLabel} numberOfLines={2}>
                      {q.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </Section>

            {member ? (
              <Section title={t('membershipSummary')} action="View full details" onAction={() => navigate('MembershipDetails')}>
                <Card>
                  <View style={S.between}>
                    <Text style={S.body}>Category</Text>
                    <Text style={S.h3}>{member.plan_name}</Text>
                  </View>
                  <View style={S.between}>
                    <Text style={S.body}>Membership ID</Text>
                    <Text style={S.h3}>{member.membership_id}</Text>
                  </View>
                  <View style={S.between}>
                    <Text style={S.body}>Activation status</Text>
                    <Badge text={status || '—'} tone={statusTone(status || '')} />
                  </View>
                  <View style={S.between}>
                    <Text style={S.body}>Expiry date</Text>
                    <Text style={S.h3}>{fmtDate(member.end_date)}</Text>
                  </View>
                </Card>
              </Section>
            ) : null}

            {member && ent ? (
              <Section title={t('holidayBalance')} action={t('seeAll')} onAction={() => navigate('Entitlements')}>
                <Card onPress={() => navigate('Entitlements')}>
                  <View style={S.row}>
                    <Stat label={t('allocated')} value={ent.allocated} />
                    <Stat label={t('used')} value={ent.used} color={C.amber} />
                    <Stat label={t('remaining')} value={ent.remaining} color={C.primary} />
                    <Stat label={t('pending')} value={ent.pending} color={C.blue} />
                  </View>
                  <Progress value={ent.used} max={Math.max(ent.allocated, 1)} />
                  <Text style={S.small}>
                    {ent.available} night(s) available for new requests · valid till {fmtDate(ent.validTo)}
                  </Text>
                </Card>
              </Section>
            ) : null}

            {member ? (
              <Section title={t('upcoming')} action={t('myBookings')} onAction={() => setTab('holidays')}>
                {upcoming ? (
                  <Card onPress={() => navigate('BookingDetail', { id: upcoming.id })}>
                    <View style={S.between}>
                      <Text style={[S.small, { fontWeight: '800', color: C.primary }]}>{upcoming.reference_number}</Text>
                      <Badge text={upcoming.status} tone={statusTone(upcoming.status)} />
                    </View>
                    <Text style={S.h3}>{upcoming.resort_name}</Text>
                    <Text style={S.body}>
                      {ICONS.calendar} {fmtDate(upcoming.check_in)} – {fmtDate(upcoming.check_out)} · {upcoming.nights} night(s)
                    </Text>
                    <Text style={S.small}>
                      {upcoming.adults} adult(s), {upcoming.children} child(ren) · {upcoming.room_category}
                    </Text>
                  </Card>
                ) : (
                  <Empty icon={ICONS.holidays} title="No upcoming holidays" body="Plan your next getaway with your membership nights." action={t('bookHoliday')} onAction={() => navigate('Booking')} />
                )}
              </Section>
            ) : null}

            <Section title={t('featured')} action={t('seeAll')} onAction={() => setTab('explore')}>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12, paddingRight: 8 }}>
                {featured.map((d) => (
                  <TouchableOpacity key={d.id} activeOpacity={0.9} onPress={() => navigate('DestinationDetail', { id: d.id })} style={st.destCard}>
                    <Image source={d.image} style={st.destImg} />
                    <View style={{ padding: 10, gap: 3 }}>
                      <Text style={S.h3}>{d.name}</Text>
                      <Text style={S.small}>
                        {ICONS.pin} {d.state === d.country ? d.country : `${d.state}, ${d.country}`}
                      </Text>
                      <Text style={S.small} numberOfLines={2}>
                        {d.short}
                      </Text>
                      <Text style={[S.link, { fontSize: 12, marginTop: 2 }]}>Explore {ICONS.chevron}</Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </Section>

            <Section title={t('recommended')} action={t('seeAll')} onAction={() => navigate('ResortList')}>
              {recommended.map((r) => (
                <Card key={r.id} onPress={() => navigate('ResortDetail', { id: r.id })} style={{ flexDirection: 'row', gap: 12, padding: 10 }}>
                  <Image source={r.image} style={st.resortThumb} />
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={S.h3} numberOfLines={1}>
                      {r.name}
                    </Text>
                    <Text style={S.small}>
                      {ICONS.pin} {r.location}
                    </Text>
                    <Text style={{ color: '#F59E0B', fontSize: 12 }}>{'★'.repeat(r.stars)}</Text>
                    <Text style={S.small} numberOfLines={1}>
                      {r.short}
                    </Text>
                  </View>
                </Card>
              ))}
            </Section>

            <Section title={t('offers')} action={t('seeAll')} onAction={() => navigate('Offers')}>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12, paddingRight: 8 }}>
                {offers.map((o) => (
                  <TouchableOpacity key={o.id} activeOpacity={0.9} onPress={() => navigate('OfferDetail', { id: o.id })} style={st.offerCard}>
                    <Image source={o.image} style={st.offerImg} />
                    <View style={st.offerOverlay}>
                      <Badge text={o.type} tone="amber" />
                      <Text style={st.offerTitle} numberOfLines={2}>
                        {o.title}
                      </Text>
                      <Text style={st.offerValid}>Valid till {fmtDate(o.validTo)}</Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </Section>

            <Section title={t('announcements')}>
              {announcements.map((a) => (
                <Card key={a.id} style={{ flexDirection: 'row', gap: 10 }}>
                  <Text style={{ fontSize: 18 }}>📣</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={S.h3}>{a.title}</Text>
                    <Text style={S.body}>{a.body}</Text>
                  </View>
                </Card>
              ))}
            </Section>
          </>
        )}

        <Section title={t('notifications')} action={t('seeAll')} onAction={() => navigate('Notifications')}>
          {notifications.filter((n) => prefs.notif[prefKey(n.category)] !== false).slice(0, 3).map((n) => (
            <NotificationItem key={n.id} n={n} />
          ))}
          {notifications.length === 0 ? <Text style={S.small}>You are all caught up.</Text> : null}
        </Section>
      </ScrollView>
    </View>
  );
}

const CAT_ICON: Record<NotificationCategory, string> = {
  Booking: ICONS.holidays,
  Membership: ICONS.card,
  Payment: ICONS.pay,
  Offer: ICONS.offer,
  Destination: ICONS.globe,
  Resort: '🏨',
  Announcement: '📣',
};

function timeAgo(iso: string) {
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  if (diff < 60) return 'Just now';
  if (diff < 3600) return `${Math.floor(diff / 60)} min ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} h ago`;
  return fmtDate(iso.slice(0, 10));
}

function NotificationItem({ n }: { n: AppNotification }) {
  const { markRead, navigate } = useApp();
  const open = () => {
    markRead(n.id);
    if (n.route) navigate(n.route.name, n.route.params);
  };
  return (
    <TouchableOpacity onPress={open} style={[st.notif, !n.read && { borderColor: C.primaryBorder, backgroundColor: '#F7FEF9' }]}>
      <Text style={{ fontSize: 20 }}>{CAT_ICON[n.category] || ICONS.bell}</Text>
      <View style={{ flex: 1, gap: 2 }}>
        <View style={S.between}>
          <Text style={[S.h3, { fontSize: 14, flex: 1 }, n.read && { fontWeight: '600' }]} numberOfLines={2}>
            {n.title}
          </Text>
          {!n.read ? <View style={st.dot} /> : null}
        </View>
        <Text style={S.body}>{n.body}</Text>
        <Text style={S.small}>
          {n.category} · {timeAgo(n.createdAt)}
          {n.route ? ` · Tap to open ${ICONS.chevron}` : ''}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const NOTIF_CATS: NotificationCategory[] = ['Booking', 'Membership', 'Payment', 'Offer', 'Destination', 'Resort', 'Announcement'];

/** Maps a notification category to the preference toggle that controls it. */
const prefKey = (c: NotificationCategory): 'Booking' | 'Membership' | 'Payment' | 'Offer' | 'Announcement' =>
  c === 'Destination' || c === 'Resort' ? 'Announcement' : (c as 'Booking' | 'Membership' | 'Payment' | 'Offer' | 'Announcement');

export function NotificationsScreen(_: { params?: any }) {
  const { notifications, markRead, navigate, prefs, unread, t } = useApp();
  const [cat, setCat] = useState('All');
  const enabled = notifications.filter((n) => prefs.notif[prefKey(n.category)] !== false);
  const hiddenCount = notifications.length - enabled.length;
  const list = enabled.filter((n) => cat === 'All' || n.category === cat);

  return (
    <View style={S.screen}>
      <Header
        title={t('notifications')}
        subtitle={unread ? `${unread} unread` : 'All caught up'}
        right={
          unread ? (
            <TouchableOpacity onPress={() => markRead('all')} hitSlop={8}>
              <Text style={S.link}>Mark all read</Text>
            </TouchableOpacity>
          ) : null
        }
      />
      <ScrollView style={S.flex} contentContainerStyle={[S.pad, { paddingBottom: 32 }]}>
        <ChipRow options={['All', ...NOTIF_CATS]} value={cat} onChange={setCat} />
        {hiddenCount > 0 ? <Notice text={`${hiddenCount} notification(s) hidden because those categories are turned off in your notification preferences.`} tone="amber" /> : null}
        {list.length === 0 ? <Empty icon={ICONS.bell} title="No notifications" body="Booking updates, membership reminders and offers will appear here." /> : list.map((n) => <NotificationItem key={n.id} n={n} />)}
        <Button title="Notification preferences" variant="outline" icon={ICONS.settings} onPress={() => navigate('NotificationPrefs')} />
      </ScrollView>
    </View>
  );
}

const st = StyleSheet.create({
  top: { backgroundColor: C.primaryDark, paddingHorizontal: 16, paddingVertical: 12, flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.primaryBorder, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  avatarImg: { width: 44, height: 44, borderRadius: 22 },
  avatarText: { fontWeight: '900', fontSize: 16, color: C.primaryDark },
  welcome: { color: '#BBF7D0', fontSize: 12, fontWeight: '600' },
  name: { color: C.white, fontSize: 18, fontWeight: '900' },
  bell: { width: 42, height: 42, borderRadius: 21, backgroundColor: 'rgba(255,255,255,0.12)', alignItems: 'center', justifyContent: 'center' },
  bellBadge: { position: 'absolute', top: 2, right: 2, minWidth: 18, height: 18, borderRadius: 9, backgroundColor: C.accent, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  bellBadgeText: { color: C.white, fontSize: 10, fontWeight: '900' },
  card: { borderRadius: 22, padding: 18, gap: 8 },
  logoPill: { backgroundColor: C.white, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  tierChip: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3 },
  tierChipText: { fontSize: 10, fontWeight: '900', letterSpacing: 1 },
  cardLabel: { color: 'rgba(255,255,255,0.65)', fontSize: 10, fontWeight: '800', letterSpacing: 0.5 },
  cardNumber: { color: C.white, fontSize: 22, fontWeight: '900', letterSpacing: 2 },
  cardValue: { color: C.white, fontSize: 13, fontWeight: '800' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  quick: { width: '31%', flexGrow: 1, backgroundColor: C.white, borderRadius: 16, borderWidth: 1, borderColor: C.border, paddingVertical: 12, alignItems: 'center', gap: 6 },
  quickIcon: { width: 42, height: 42, borderRadius: 14, backgroundColor: C.primarySoft, alignItems: 'center', justifyContent: 'center' },
  quickLabel: { fontSize: 11.5, fontWeight: '800', color: C.text, textAlign: 'center', paddingHorizontal: 4 },
  destCard: { width: 210, backgroundColor: C.white, borderRadius: 18, borderWidth: 1, borderColor: C.border, overflow: 'hidden' },
  destImg: { width: 210, height: 120 },
  resortThumb: { width: 84, height: 84, borderRadius: 12 },
  offerCard: { width: 260, height: 150, borderRadius: 18, overflow: 'hidden' },
  offerImg: { position: 'absolute', width: 260, height: 150 },
  offerOverlay: { flex: 1, justifyContent: 'flex-end', padding: 12, gap: 4, backgroundColor: 'rgba(0,0,0,0.38)' },
  offerTitle: { color: C.white, fontWeight: '900', fontSize: 15 },
  offerValid: { color: '#E5E7EB', fontSize: 11, fontWeight: '600' },
  notif: { flexDirection: 'row', gap: 12, backgroundColor: C.white, borderRadius: 16, borderWidth: 1, borderColor: C.border, padding: 12 },
  dot: { width: 9, height: 9, borderRadius: 5, backgroundColor: C.accent },
});
