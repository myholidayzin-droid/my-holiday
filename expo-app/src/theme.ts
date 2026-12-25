import { StyleSheet } from 'react-native';

export const C = {
  primary: '#15803D',
  primaryDark: '#14532D',
  primarySoft: '#ECFDF5',
  primaryBorder: '#86EFAC',
  accent: '#DC2626',
  purple: '#6D28D9',
  amber: '#B45309',
  amberSoft: '#FEF3C7',
  blue: '#1D4ED8',
  blueSoft: '#EFF6FF',
  redSoft: '#FEF2F2',
  ink: '#0F172A',
  text: '#111827',
  sub: '#4B5563',
  muted: '#6B7280',
  border: '#E5E7EB',
  inputBorder: '#D1D5DB',
  bg: '#F6F8F6',
  card: '#FFFFFF',
  white: '#FFFFFF',
};

/** Card colour schemes per membership category. Keys come from members.tier_color; unknown keys fall back to `default`. */
export const TIERS: Record<string, { label: string; bg: string; bg2: string; chip: string }> = {
  red: { label: 'RED PRIVILEGE', bg: '#991B1B', bg2: '#7F1D1D', chip: '#FCA5A5' },
  purple: { label: 'PURPLE ELITE', bg: '#4C1D95', bg2: '#3B0764', chip: '#C4B5FD' },
  silver: { label: 'SILVER', bg: '#475569', bg2: '#334155', chip: '#E2E8F0' },
  gold: { label: 'GOLD', bg: '#A16207', bg2: '#713F12', chip: '#FDE68A' },
  platinum: { label: 'PLATINUM', bg: '#1F2937', bg2: '#111827', chip: '#D1D5DB' },
  premium: { label: 'PREMIUM', bg: '#0F766E', bg2: '#134E4A', chip: '#99F6E4' },
  default: { label: 'MEMBER', bg: '#14532D', bg2: '#052E16', chip: '#86EFAC' },
};

export const tierOf = (key?: string | null) => TIERS[(key || '').toLowerCase()] || TIERS.default;

export const S = StyleSheet.create({
  flex: { flex: 1 },
  screen: { flex: 1, backgroundColor: C.bg },
  pad: { padding: 16, gap: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  h1: { fontSize: 22, fontWeight: '900', color: C.ink },
  h2: { fontSize: 18, fontWeight: '800', color: C.ink },
  h3: { fontSize: 15, fontWeight: '800', color: C.text },
  body: { fontSize: 13, color: C.sub, lineHeight: 19 },
  small: { fontSize: 11, color: C.muted, lineHeight: 16 },
  label: { fontSize: 11, fontWeight: '800', color: '#374151', letterSpacing: 0.4 },
  link: { fontSize: 13, color: C.primary, fontWeight: '800' },
  divider: { height: 1, backgroundColor: C.border, marginVertical: 6 },
});
