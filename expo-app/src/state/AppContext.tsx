import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Platform } from 'react-native';
import { MemberRow, supabase } from '../lib/supabase';
import {
  AppNotification,
  Booking,
  FamilyMember,
  Feedback,
  LedgerRow,
  Payment,
  PENDING_STATUSES,
  Prefs,
  Profile,
  Referral,
  ServiceRequest,
  SessionInfo,
  SupportTicket,
} from '../lib/types';
import { getLocal, mergeById, pullRemote, pushRemote, removeLocal, setLocal, uid } from '../lib/store';
import {
  AppConfig,
  CmsAnnouncement,
  CmsDestination,
  CmsOffer,
  CmsResort,
  Entitlement,
  entitlementSummary,
  fetchAllFamilyForAdmin,
  fetchAllTicketsForAdmin,
  fetchBookings,
  fetchCmsItems,
  fetchLedger,
  fetchProfileChangeRequests,
  findMemberById,
  last10,
  parseISO,
} from '../lib/api';
import { ANNOUNCEMENTS, DESTINATIONS, Destination, IMG, OFFERS, Offer, RESORTS, Resort } from '../data/catalog';
import { DICTS, Lang, TKey } from '../i18n';

export type TabId = 'home' | 'explore' | 'holidays' | 'membership' | 'profile';
export type Phase = 'splash' | 'onboarding' | 'auth' | 'app';
export interface Route {
  key: string;
  name: string;
  params?: any;
}

const DEFAULT_PREFS: Prefs = {
  language: 'en',
  notif: { Booking: true, Membership: true, Payment: true, Offer: true, Announcement: true },
  marketingConsent: false,
  shareUsageData: false,
  showPhotoOnCard: true,
};

interface Wish {
  destinations: string[];
  resorts: string[];
}

interface Ctx {
  // navigation
  phase: Phase;
  setPhase: (p: Phase) => void;
  tab: TabId;
  setTab: (t: TabId) => void;
  stack: Route[];
  navigate: (name: string, params?: any) => void;
  replace: (name: string, params?: any) => void;
  goBack: () => boolean;
  popToRoot: () => void;
  // session
  profile: Profile | null;
  member: MemberRow | null;
  isAdmin: boolean;
  memberKey: string;
  signIn: (profile: Profile, member: MemberRow | null) => Promise<void>;
  signOut: () => Promise<void>;
  restoreSession: () => Promise<boolean>;
  saveProfile: (p: Profile) => Promise<void>;
  setMember: (m: MemberRow | null) => void;
  refresh: () => Promise<void>;
  refreshing: boolean;
  // data
  bookings: Booking[];
  ledger: LedgerRow[];
  ent: Entitlement | null;
  notifications: AppNotification[];
  unread: number;
  notify: (n: Omit<AppNotification, 'id' | 'createdAt' | 'read'>) => void;
  markRead: (id: string | 'all') => void;
  wish: Wish;
  toggleWish: (kind: keyof Wish, id: string) => void;
  recent: Wish;
  addRecent: (kind: keyof Wish, id: string) => void;
  family: FamilyMember[];
  saveFamily: (f: FamilyMember) => void;
  tickets: SupportTicket[];
  saveTicket: (t: SupportTicket) => void;
  payments: Payment[];
  savePayment: (p: Payment) => void;
  requests: ServiceRequest[];
  saveRequest: (r: ServiceRequest) => void;
  feedback: Feedback[];
  saveFeedback: (f: Feedback) => void;
  referrals: Referral[];
  saveReferral: (r: Referral) => void;
  sessions: SessionInfo[];
  revokeSession: (id: string) => void;
  bookingCharges: Record<string, number>;
  setBookingCharge: (ref: string, amount: number) => void;
  prefs: Prefs;
  setPrefs: (p: Prefs) => void;
  t: (k: TKey) => string;
  lang: Lang;
  appConfig: AppConfig | null;
  setAppConfig: (c: AppConfig | null) => void;
  appLocked: boolean;
  setAppLocked: (v: boolean) => void;
  announcements: Array<{ id: string; title: string; body: string }>;
  offers: Offer[];
  destinations: Destination[];
  resorts: Resort[];
  refreshCms: () => Promise<void>;
}

const AppCtx = createContext<Ctx | null>(null);

export const useApp = () => {
  const c = useContext(AppCtx);
  if (!c) throw new Error('useApp outside provider');
  return c;
};

/** Upsert by id into a list held in state, persist locally and best-effort to Supabase. */
function useSyncedList<T extends { id: string }>(name: string, table: string | null, memberKey: string) {
  const [items, setItems] = useState<T[]>([]);
  const keyRef = useRef(memberKey);
  keyRef.current = memberKey;

  const load = useCallback(async (key: string): Promise<T[]> => {
    if (!key) {
      setItems([]);
      return [];
    }
    const local = await getLocal<T[]>(`${key}:${name}`, []);
    setItems(local);
    if (table) {
      const remote = await pullRemote<T>(table, key);
      if (remote && keyRef.current === key) {
        const merged = mergeById(local, remote);
        setItems(merged);
        setLocal(`${key}:${name}`, merged);
        return merged;
      }
    }
    return local;
  }, [name, table]);

  const save = useCallback(
    (item: T) => {
      setItems((prev) => {
        const next = prev.some((x) => x.id === item.id) ? prev.map((x) => (x.id === item.id ? item : x)) : [item, ...prev];
        setLocal(`${keyRef.current}:${name}`, next);
        return next;
      });
      if (table && keyRef.current) pushRemote(table, keyRef.current, item as { id: string } & Record<string, unknown>);
    },
    [name, table]
  );

  return { items, setItems, load, save };
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  // ---------- navigation ----------
  const [phase, setPhaseState] = useState<Phase>('splash');
  const [tab, setTabState] = useState<TabId>('home');
  const [stack, setStack] = useState<Route[]>([]);

  const setPhase = useCallback((p: Phase) => {
    setStack([]);
    setTabState('home');
    setPhaseState(p);
  }, []);
  const setTab = useCallback((t: TabId) => {
    setStack([]);
    setTabState(t);
  }, []);
  const navigate = useCallback((name: string, params?: any) => {
    setStack((s) => [...s, { key: uid(), name, params }]);
  }, []);
  const replace = useCallback((name: string, params?: any) => {
    setStack((s) => [...s.slice(0, -1), { key: uid(), name, params }]);
  }, []);
  const stackRef = useRef(stack);
  stackRef.current = stack;
  const tabRef = useRef(tab);
  tabRef.current = tab;
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const goBack = useCallback(() => {
    if (stackRef.current.length > 0) {
      setStack((s) => s.slice(0, -1));
      return true;
    }
    if (phaseRef.current === 'app' && tabRef.current !== 'home') {
      setTabState('home');
      return true;
    }
    return false;
  }, []);
  const popToRoot = useCallback(() => setStack([]), []);

  // ---------- session ----------
  const [profile, setProfile] = useState<Profile | null>(null);
  const [member, setMember] = useState<MemberRow | null>(null);
  const memberKey = member?.membership_id || (profile ? `P-${last10(profile.phone) || profile.email}` : '');

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [ledger, setLedger] = useState<LedgerRow[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [wish, setWish] = useState<Wish>({ destinations: [], resorts: [] });
  const [recent, setRecent] = useState<Wish>({ destinations: [], resorts: [] });
  const [sessions, setSessions] = useState<SessionInfo[]>([]);
  const [bookingCharges, setBookingCharges] = useState<Record<string, number>>({});
  const [prefs, setPrefsState] = useState<Prefs>(DEFAULT_PREFS);
  const [appConfig, setAppConfig] = useState<AppConfig | null>(null);
  const [appLocked, setAppLocked] = useState(false);
  const [cmsAnnouncements, setCmsAnnouncements] = useState<CmsAnnouncement[]>([]);
  const [cmsOffers, setCmsOffers] = useState<CmsOffer[]>([]);
  const [cmsDestinations, setCmsDestinations] = useState<CmsDestination[]>([]);
  const [cmsResorts, setCmsResorts] = useState<CmsResort[]>([]);

  const refreshCms = useCallback(async () => {
    const [anns, offs, dests, ress] = await Promise.all([
      fetchCmsItems<CmsAnnouncement>('app_cms_announcements'),
      fetchCmsItems<CmsOffer>('app_cms_offers'),
      fetchCmsItems<CmsDestination>('app_cms_destinations'),
      fetchCmsItems<CmsResort>('app_cms_resorts'),
    ]);
    setCmsAnnouncements(anns);
    setCmsOffers(offs);
    setCmsDestinations(dests);
    setCmsResorts(ress);
  }, []);

  useEffect(() => {
    void refreshCms();
  }, [refreshCms]);

  const family = useSyncedList<FamilyMember>('family', 'app_family_members', memberKey);
  const tickets = useSyncedList<SupportTicket>('tickets', 'app_support_tickets', memberKey);
  const payments = useSyncedList<Payment>('payments', 'app_payments', memberKey);
  const requests = useSyncedList<ServiceRequest>('requests', 'app_service_requests', memberKey);
  const feedback = useSyncedList<Feedback>('feedback', 'app_feedback', memberKey);
  const referrals = useSyncedList<Referral>('referrals', 'app_referrals', memberKey);

  const keyRef = useRef(memberKey);
  keyRef.current = memberKey;

  useEffect(() => {
    getLocal<Prefs>('prefs', DEFAULT_PREFS).then((p) => setPrefsState({ ...DEFAULT_PREFS, ...p, notif: { ...DEFAULT_PREFS.notif, ...p.notif } }));
  }, []);

  const setPrefs = useCallback((p: Prefs) => {
    setPrefsState(p);
    setLocal('prefs', p);
  }, []);

  const notify = useCallback(
    (n: Omit<AppNotification, 'id' | 'createdAt' | 'read'>) => {
      const item: AppNotification = { ...n, id: uid(), createdAt: new Date().toISOString(), read: false };
      setNotifications((prev) => {
        const next = [item, ...prev].slice(0, 200);
        setLocal(`${keyRef.current}:notifications`, next);
        return next;
      });
    },
    []
  );

  const markRead = useCallback((id: string | 'all') => {
    setNotifications((prev) => {
      const next = prev.map((n) => (id === 'all' || n.id === id ? { ...n, read: true } : n));
      setLocal(`${keyRef.current}:notifications`, next);
      return next;
    });
  }, []);

  const loadRemote = useCallback(
    async (m: MemberRow | null, key: string) => {
      if (!m) {
        setBookings([]);
        setLedger([]);
        return;
      }
      try {
        const [bk, ld] = await Promise.all([fetchBookings(m.membership_id, m.role === 'admin'), fetchLedger(m.membership_id)]);
        setBookings(bk);
        setLedger(ld);
        // booking status change → notification
        const known = await getLocal<Record<string, string>>(`${key}:bookingStatus`, {});
        const firstRun = Object.keys(known).length === 0;
        const nextKnown: Record<string, string> = {};
        const fresh: AppNotification[] = [];
        bk.filter((b) => b.member_id === m.membership_id).forEach((b) => {
          nextKnown[b.reference_number] = b.status;
          const prev = known[b.reference_number];
          if (!firstRun && prev && prev !== b.status) {
            fresh.push({
              id: uid(),
              category: 'Booking',
              title: `Booking ${b.reference_number}: ${b.status}`,
              body: `${b.resort_name} · ${b.check_in} to ${b.check_out}`,
              createdAt: new Date().toISOString(),
              read: false,
              route: { name: 'BookingDetail', params: { id: b.id } },
            });
          }
          // check-in reminder within 7 days
          const daysTo = (parseISO(b.check_in).getTime() - Date.now()) / 86400000;
          const remKey = `${b.reference_number}:reminder`;
          if (b.status === 'Confirmed' && daysTo >= 0 && daysTo <= 7 && !known[remKey]) {
            nextKnown[remKey] = '1';
            fresh.push({
              id: uid(),
              category: 'Booking',
              title: 'Upcoming check-in reminder',
              body: `Your stay at ${b.resort_name} begins on ${b.check_in}. Have a great holiday!`,
              createdAt: new Date().toISOString(),
              read: false,
              route: { name: 'BookingDetail', params: { id: b.id } },
            });
          } else if (known[remKey]) nextKnown[remKey] = known[remKey];
        });
        setLocal(`${key}:bookingStatus`, nextKnown);

        // Admin inbox alerts for new member Bookings, Profile/Mobile Changes, Tickets, and Family requests
        if (m.role === 'admin') {
          const seen = new Set(await getLocal<string[]>(`${key}:adminSeen`, []));
          const [profReqs, admTickets, admFamily] = await Promise.all([
            fetchProfileChangeRequests().catch(() => []),
            fetchAllTicketsForAdmin().catch(() => []),
            fetchAllFamilyForAdmin().catch(() => []),
          ]);

          bk.filter((b) => PENDING_STATUSES.includes(b.status)).forEach((b) => {
            const token = `bk:${b.id}:${b.status}`;
            if (!seen.has(token)) {
              seen.add(token);
              fresh.push({
                id: uid(),
                category: 'Booking',
                title: `New booking request: ${b.reference_number}`,
                body: `${b.member_name} (${b.member_id}) · ${b.resort_name}`,
                createdAt: b.created_at || new Date().toISOString(),
                read: false,
                route: { name: 'Admin', params: { section: 'Bookings' } },
              });
            }
          });

          profReqs
            .filter((r) => r.payload.status === 'Submitted' || r.payload.status === 'In Progress')
            .forEach((r) => {
              const token = `req:${r.id}:${r.payload.status}`;
              if (!seen.has(token)) {
                seen.add(token);
                fresh.push({
                  id: uid(),
                  category: 'Membership',
                  title: `Profile / Mobile change: ${r.memberKey}`,
                  body: `${r.payload.number} · ${r.payload.details.split('\n')[0]}`,
                  createdAt: r.payload.createdAt || new Date().toISOString(),
                  read: false,
                  route: { name: 'Admin', params: { section: 'Profile Changes' } },
                });
              }
            });

          admTickets
            .filter((t) => t.payload.status === 'Open')
            .forEach((t) => {
              const token = `tkt:${t.id}`;
              if (!seen.has(token)) {
                seen.add(token);
                fresh.push({
                  id: uid(),
                  category: 'Announcement',
                  title: `New support ticket: ${t.payload.number}`,
                  body: `${t.memberKey} · ${t.payload.subject}`,
                  createdAt: t.payload.createdAt || new Date().toISOString(),
                  read: false,
                  route: { name: 'Admin', params: { section: 'Tickets' } },
                });
              }
            });

          admFamily
            .filter((f) => f.payload.status === 'Pending Approval')
            .forEach((f) => {
              const token = `fam:${f.id}`;
              if (!seen.has(token)) {
                seen.add(token);
                fresh.push({
                  id: uid(),
                  category: 'Membership',
                  title: `Family approval needed: ${f.memberKey}`,
                  body: `${f.payload.name} (${f.payload.kind} · ${f.payload.relation})`,
                  createdAt: f.payload.createdAt || new Date().toISOString(),
                  read: false,
                  route: { name: 'Admin', params: { section: 'Family' } },
                });
              }
            });

          await setLocal(`${key}:adminSeen`, Array.from(seen).slice(-300));
        }

        if (fresh.length) {
          setNotifications((prev) => {
            const next = [...fresh, ...prev].slice(0, 200);
            setLocal(`${key}:notifications`, next);
            return next;
          });
        }
      } catch {
        // offline – keep whatever we had
      }
    },
    []
  );

  const loadLocalData = useCallback(
    async (key: string, m: MemberRow | null) => {
      const [n, w, r, s, bc] = await Promise.all([
        getLocal<AppNotification[] | null>(`${key}:notifications`, null),
        getLocal<Wish>(`${key}:wish`, { destinations: [], resorts: [] }),
        getLocal<Wish>(`${key}:recent`, { destinations: [], resorts: [] }),
        getLocal<SessionInfo[]>(`${key}:sessions`, []),
        getLocal<Record<string, number>>(`${key}:bookingCharges`, {}),
      ]);
      setWish(w);
      setRecent(r);
      setBookingCharges(bc);
      // record this device session
      const deviceName = `${Platform.OS === 'ios' ? 'iPhone / iPad' : 'Android device'} (${String((Platform.constants as any)?.Model || (Platform.constants as any)?.Brand || 'this device')})`;
      const thisDevice: SessionInfo = { id: `device-${Platform.OS}`, device: deviceName, platform: `${Platform.OS} ${Platform.Version}`, signedInAt: new Date().toISOString(), current: true };
      const nextSessions = [thisDevice, ...s.filter((x) => x.id !== thisDevice.id).map((x) => ({ ...x, current: false }))];
      setSessions(nextSessions);
      setLocal(`${key}:sessions`, nextSessions);

      if (n) setNotifications(n);
      else {
        const seed: AppNotification[] = [
          {
            id: uid(),
            category: 'Announcement',
            title: 'Welcome to My Holidayz',
            body: 'Manage your membership, explore destinations and request holidays – all in one app.',
            createdAt: new Date().toISOString(),
            read: false,
          },
          {
            id: uid(),
            category: 'Offer',
            title: 'Goa Winter Escape – extra night free',
            body: 'Book 4 nights in Goa and get the 5th night free. Valid till 28 Feb 2027.',
            createdAt: new Date().toISOString(),
            read: false,
            route: { name: 'OfferDetail', params: { id: 'off-goa-winter' } },
          },
        ];
        if (m?.end_date) {
          const days = (parseISO(m.end_date).getTime() - Date.now()) / 86400000;
          if (days > 0 && days <= 90)
            seed.unshift({
              id: uid(),
              category: 'Membership',
              title: 'Membership expiring soon',
              body: `Your membership expires on ${m.end_date}. Renew now to keep enjoying your holidays.`,
              createdAt: new Date().toISOString(),
              read: false,
              route: { name: 'Renewal' },
            });
        }
        setNotifications(seed);
        setLocal(`${key}:notifications`, seed);
      }
      // seed family with the primary member
      const fam = await getLocal<FamilyMember[] | null>(`${key}:family`, null);
      if (!fam && m) {
        const primary: FamilyMember = {
          id: `primary-${m.membership_id}`,
          name: m.name,
          relation: 'Self',
          dob: '',
          phone: m.phone,
          kind: 'Primary',
          status: 'Approved',
          createdAt: new Date().toISOString(),
        };
        await setLocal(`${key}:family`, [primary]);
      }
      await Promise.all([family.load(key), tickets.load(key), payments.load(key), requests.load(key), feedback.load(key), referrals.load(key)]);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const keyFor = (p: Profile, m: MemberRow | null) => m?.membership_id || `P-${last10(p.phone) || p.email}`;

  const syncApprovedProfile = useCallback(
    async (m: MemberRow | null, reqs: ServiceRequest[], currentProfile: Profile | null) => {
      if (!m || !currentProfile) return;
      const key = m.membership_id;
      const applied = await getLocal<string[]>(`${key}:appliedProfileReqs`, []);
      const newlyApproved = reqs
        .filter((r) => r.kind === 'Profile Change' && r.status === 'Approved' && !applied.includes(r.id))
        .sort((a, b) => (a.resolvedAt || a.createdAt).localeCompare(b.resolvedAt || b.createdAt));

      let nextProfile: Profile = {
        ...currentProfile,
        name: m.name,
        email: m.email,
        phone: last10(m.phone) || currentProfile.phone,
      };
      if (newlyApproved.length > 0) {
        for (const r of newlyApproved) {
          if (r.changes) {
            nextProfile = { ...nextProfile, ...r.changes };
          }
        }
        // Authoritative member columns from Supabase always win
        nextProfile.name = m.name;
        nextProfile.email = m.email;
        nextProfile.phone = last10(m.phone) || nextProfile.phone;
        if (newlyApproved.some((r) => r.changes?.email)) nextProfile.emailVerified = true;
        await setLocal(`${key}:appliedProfileReqs`, [...applied, ...newlyApproved.map((r) => r.id)]);
      }

      const changed = JSON.stringify(nextProfile) !== JSON.stringify(currentProfile);
      if (changed) {
        setProfile(nextProfile);
        await setLocal(`profile:${key}`, nextProfile);
        const s = await getLocal<{ profile: Profile; memberId: string | null } | null>('session', null);
        if (s) await setLocal('session', { profile: nextProfile, memberId: s.memberId });
        // Keep Primary entry in family list aligned with updated member details
        const fam = await getLocal<FamilyMember[]>(`${key}:family`, []);
        const primary = fam.find((x) => x.kind === 'Primary');
        if (primary && (primary.name !== m.name || primary.phone !== m.phone)) {
          const updatedFam = fam.map((x) => (x.kind === 'Primary' ? { ...x, name: m.name, phone: m.phone } : x));
          family.setItems(updatedFam);
          await setLocal(`${key}:family`, updatedFam);
        }
      }

      // Notify member once when a Profile Change request is newly Approved or Rejected
      const notifiedIds = await getLocal<string[]>(`${key}:notifiedProfileReqs`, []);
      const resolvedToNotify = reqs.filter(
        (r) => r.kind === 'Profile Change' && (r.status === 'Approved' || r.status === 'Rejected') && !notifiedIds.includes(`${r.id}:${r.status}`)
      );
      if (resolvedToNotify.length > 0) {
        await setLocal(`${key}:notifiedProfileReqs`, [...notifiedIds, ...resolvedToNotify.map((r) => `${r.id}:${r.status}`)]);
        for (const r of resolvedToNotify) {
          notify({
            category: 'Membership',
            title: r.status === 'Approved' ? 'Profile update approved' : 'Profile update rejected',
            body: r.status === 'Approved' ? `Your profile change (${r.number}) has been applied everywhere.` : `Your profile change request (${r.number}) was rejected by Admin.`,
            route: { name: 'EditProfile' },
          });
        }
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [notify]
  );

  useEffect(() => {
    if (member && profile) {
      void syncApprovedProfile(member, requests.items, profile);
    }
  }, [member, profile, requests.items, syncApprovedProfile]);

  const signIn = useCallback(
    async (p: Profile, m: MemberRow | null) => {
      setProfile(p);
      setMember(m);
      setAppLocked(false);
      const key = keyFor(p, m);
      await setLocal('session', { profile: p, memberId: m?.membership_id || null });
      await loadLocalData(key, m);
      loadRemote(m, key);
      setPhase('app');
    },
    [loadLocalData, loadRemote, setPhase]
  );

  const restoreSession = useCallback(async () => {
    const s = await getLocal<{ profile: Profile; memberId: string | null } | null>('session', null);
    if (!s?.profile) return false;
    const savedPrefs = await getLocal<Prefs>('prefs', DEFAULT_PREFS);
    if (savedPrefs?.biometricLock) setAppLocked(true);
    let m: MemberRow | null = null;
    if (s.memberId) {
      try {
        m = await findMemberById(s.memberId);
      } catch {
        m = null;
      }
      if (!m) {
        const cached = await getLocal<MemberRow | null>(`${s.memberId}:memberCache`, null);
        m = cached;
      }
    }
    const syncedProfile = m
      ? { ...s.profile, name: m.name, email: m.email, phone: last10(m.phone) || s.profile.phone }
      : s.profile;
    setProfile(syncedProfile);
    setMember(m);
    const key = keyFor(syncedProfile, m);
    await loadLocalData(key, m);
    loadRemote(m, key);
    return true;
  }, [loadLocalData, loadRemote]);

  useEffect(() => {
    if (member) setLocal(`${member.membership_id}:memberCache`, member);
  }, [member]);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut().catch(() => {});
    await removeLocal('session');
    setProfile(null);
    setMember(null);
    setAppLocked(false);
    setBookings([]);
    setLedger([]);
    setNotifications([]);
    family.setItems([]);
    tickets.setItems([]);
    payments.setItems([]);
    requests.setItems([]);
    feedback.setItems([]);
    referrals.setItems([]);
    setPhase('auth');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [setPhase]);

  const saveProfile = useCallback(async (p: Profile) => {
    setProfile(p);
    const s = await getLocal<{ profile: Profile; memberId: string | null } | null>('session', null);
    await setLocal('session', { profile: p, memberId: s?.memberId ?? null });
  }, []);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    try {
      let m = member;
      if (member) {
        const fresh = await findMemberById(member.membership_id).catch(() => null);
        if (fresh) {
          m = fresh;
          setMember(fresh);
        }
      }
      await loadRemote(m, keyRef.current);
      await Promise.all([refreshCms(), family.load(keyRef.current), tickets.load(keyRef.current), payments.load(keyRef.current), requests.load(keyRef.current)]);
    } finally {
      setRefreshing(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [member, loadRemote]);

  const toggleWish = useCallback((kind: keyof Wish, id: string) => {
    setWish((w) => {
      const list = w[kind].includes(id) ? w[kind].filter((x) => x !== id) : [id, ...w[kind]];
      const next = { ...w, [kind]: list };
      setLocal(`${keyRef.current}:wish`, next);
      return next;
    });
  }, []);

  const addRecent = useCallback((kind: keyof Wish, id: string) => {
    setRecent((r) => {
      const next = { ...r, [kind]: [id, ...r[kind].filter((x) => x !== id)].slice(0, 10) };
      setLocal(`${keyRef.current}:recent`, next);
      return next;
    });
  }, []);

  const revokeSession = useCallback((id: string) => {
    setSessions((s) => {
      const next = s.filter((x) => x.id !== id);
      setLocal(`${keyRef.current}:sessions`, next);
      return next;
    });
  }, []);

  const setBookingCharge = useCallback((ref: string, amount: number) => {
    setBookingCharges((c) => {
      const next = { ...c, [ref]: amount };
      setLocal(`${keyRef.current}:bookingCharges`, next);
      return next;
    });
  }, []);

  const ent = useMemo(() => (member ? entitlementSummary(member, bookings) : null), [member, bookings]);

  const announcements = useMemo(() => {
    const map = new Map<string, { id: string; title: string; body: string }>(ANNOUNCEMENTS.map((a) => [a.id, a]));
    cmsAnnouncements.forEach((a) => {
      if (a.hidden) map.delete(a.id);
      else map.set(a.id, { id: a.id, title: a.title, body: a.body });
    });
    return Array.from(map.values()).reverse();
  }, [cmsAnnouncements]);

  const offers = useMemo(() => {
    const map = new Map<string, Offer>(OFFERS.map((o) => [o.id, o]));
    cmsOffers.forEach((o) => {
      if (o.hidden) map.delete(o.id);
      else
        map.set(o.id, {
          id: o.id,
          title: o.title,
          type: o.type,
          image: o.imageUrl ? { uri: o.imageUrl } : IMG.hero,
          description: o.description,
          categories: o.categories || 'All Red & Purple members',
          validFrom: o.validFrom,
          validTo: o.validTo,
          terms: o.terms?.length ? o.terms : ['Subject to resort availability'],
          redeem: o.redeem || 'Mention while booking or show your digital card at check-in.',
          destinationId: o.destinationId,
        });
    });
    return Array.from(map.values());
  }, [cmsOffers]);

  const destinations = useMemo(() => {
    const map = new Map<string, Destination>(DESTINATIONS.map((d) => [d.id, d]));
    cmsDestinations.forEach((d) => {
      if (d.hidden) map.delete(d.id);
      else {
        const existing = map.get(d.id);
        const img = d.imageUrl ? { uri: d.imageUrl } : existing?.image || IMG.beach;
        map.set(d.id, {
          id: d.id,
          name: d.name,
          country: d.country,
          state: d.state || d.country,
          scope: d.scope,
          categories: existing?.categories || ['Family', 'Weekend Getaway'],
          image: img,
          gallery: d.imageUrl ? [img] : existing?.gallery || [IMG.beach],
          short: d.short,
          overview: d.overview || d.short,
          bestTime: d.bestTime || 'October to March',
          attractions: existing?.attractions || ['Local sightseeing & resort activities'],
          travelInfo: existing?.travelInfo || ['Contact our reservation desk for transfer assistance'],
          popularity: (d as any).popularity || existing?.popularity || 88,
          lat: (d as any).lat || existing?.lat || 15.2993,
          lon: (d as any).lon || existing?.lon || 74.124,
          memberOffer: d.memberOffer || existing?.memberOffer,
        });
      }
    });
    return Array.from(map.values());
  }, [cmsDestinations]);

  const resorts = useMemo(() => {
    const map = new Map<string, Resort>(RESORTS.map((r) => [r.id, r]));
    cmsResorts.forEach((r) => {
      if (r.hidden) map.delete(r.id);
      else {
        const existing = map.get(r.id);
        const rx = r as any;
        const img = r.imageUrl ? { uri: r.imageUrl } : existing?.image || IMG.hero;
        map.set(r.id, {
          id: r.id,
          name: r.name,
          destinationId: r.destinationId,
          location: r.location,
          category: r.category || '4-Star Partner Resort',
          stars: r.stars || 4,
          image: img,
          gallery: r.imageUrl ? [img] : existing?.gallery || [IMG.hero],
          short: r.short,
          overview: r.overview || r.short,
          amenities: Array.isArray(rx.amenities) && rx.amenities.length ? rx.amenities : existing?.amenities || ['Swimming Pool', 'Restaurant', 'Wi-Fi', 'Parking'],
          facilities: Array.isArray(rx.facilities) && rx.facilities.length ? rx.facilities : existing?.facilities || ['Pool', 'Restaurant', 'Wi-Fi', 'Parking'],
          nearby: Array.isArray(rx.nearby) && rx.nearby.length ? rx.nearby : existing?.nearby || ['Explore destination attractions via reservation desk'],
          rooms: Array.isArray(rx.rooms) && rx.rooms.length ? rx.rooms : existing?.rooms || [
            {
              id: `${r.id}-deluxe`,
              type: 'Deluxe Room',
              occupancy: '2 Adults + 2 Children',
              maxAdults: 2,
              maxChildren: 2,
              beds: '1 King or 2 Twin Beds',
              amenities: ['Air conditioning', 'Wi-Fi', 'Complimentary breakfast'],
              meals: 'Complimentary breakfast',
              extraCharges: 'Extra bed ₹1,500/night beyond standard occupancy',
              upgradeFeePerNight: 0,
            },
          ],
          contact: rx.contact || existing?.contact || '+91 73533 33701',
          eligiblePlans: r.eligiblePlans || 'All Red & Purple plans',
          liveInventory: false,
        });
      }
    });
    return Array.from(map.values());
  }, [cmsResorts]);

  const lang = prefs.language;
  const t = useCallback((k: TKey) => DICTS[lang][k] || DICTS.en[k], [lang]);
  const prefCat = (c: string) => (c === 'Destination' || c === 'Resort' ? 'Announcement' : c) as keyof Prefs['notif'];
  const unread = notifications.filter((n) => !n.read && prefs.notif[prefCat(n.category)] !== false).length;

  const value: Ctx = {
    phase,
    setPhase,
    tab,
    setTab,
    stack,
    navigate,
    replace,
    goBack,
    popToRoot,
    profile,
    member,
    isAdmin: member?.role === 'admin',
    memberKey,
    signIn,
    signOut,
    restoreSession,
    saveProfile,
    setMember,
    refresh,
    refreshing,
    bookings,
    ledger,
    ent,
    notifications,
    unread,
    notify,
    markRead,
    wish,
    toggleWish,
    recent,
    addRecent,
    family: family.items,
    saveFamily: family.save,
    tickets: tickets.items,
    saveTicket: tickets.save,
    payments: payments.items,
    savePayment: payments.save,
    requests: requests.items,
    saveRequest: requests.save,
    feedback: feedback.items,
    saveFeedback: feedback.save,
    referrals: referrals.items,
    saveReferral: referrals.save,
    sessions,
    revokeSession,
    bookingCharges,
    setBookingCharge,
    prefs,
    setPrefs,
    t,
    lang,
    appConfig,
    setAppConfig,
    appLocked,
    setAppLocked,
    announcements,
    offers,
    destinations,
    resorts,
    refreshCms,
  };

  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}
