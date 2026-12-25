import React from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
  ScrollView,
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import { C, S } from '../theme';
import { useApp } from '../state/AppContext';

export const ICONS = {
  home: '🏠',
  explore: '🧭',
  holidays: '🧳',
  card: '💳',
  profile: '👤',
  bell: '🔔',
  back: '‹',
  calendar: '📅',
  pin: '📍',
  star: '★',
  heart: '♥',
  heartOutline: '♡',
  search: '🔍',
  family: '👨‍👩‍👧',
  offer: '🎁',
  pay: '💰',
  support: '🎧',
  phone: '📞',
  mail: '✉️',
  whatsapp: '💬',
  doc: '📄',
  shield: '🛡️',
  globe: '🌐',
  history: '🕘',
  moon: '🌙',
  check: '✓',
  cross: '✕',
  chevron: '›',
  qr: '▦',
  gift: '🎉',
  info: 'ℹ️',
  sun: '☀️',
  upgrade: '⬆️',
  renew: '🔄',
  logout: '⎋',
  settings: '⚙️',
  lock: '🔒',
  feedback: '⭐',
  tips: '💡',
  map: '🗺️',
  video: '▶️',
  share: '📤',
  download: '⬇️',
  admin: '🧑‍💼',
  device: '📱',
  wallet: '👛',
  ticket: '🎫',
  update: '⤓',
};

export function Header({ title, subtitle, right, onBack, dark }: { title: string; subtitle?: string; right?: React.ReactNode; onBack?: (() => void) | null; dark?: boolean }) {
  const { goBack } = useApp();
  const back = onBack === undefined ? goBack : onBack;
  return (
    <View style={[st.header, dark && { backgroundColor: C.primaryDark, borderBottomColor: C.primaryDark }]}>
      {back ? (
        <TouchableOpacity onPress={() => back()} style={st.backBtn} hitSlop={12} accessibilityLabel="Go back">
          <Text style={[st.backText, dark && { color: C.white }]}>{ICONS.back}</Text>
        </TouchableOpacity>
      ) : null}
      <View style={{ flex: 1 }}>
        <Text style={[st.headerTitle, dark && { color: C.white }]} numberOfLines={1}>
          {title}
        </Text>
        {subtitle ? (
          <Text style={[S.small, dark && { color: '#BBF7D0' }]} numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {right}
    </View>
  );
}

export function Screen({
  title,
  subtitle,
  right,
  children,
  scroll = true,
  onRefresh,
  refreshing,
  back,
  footer,
  contentStyle,
}: {
  title?: string;
  subtitle?: string;
  right?: React.ReactNode;
  children: React.ReactNode;
  scroll?: boolean;
  onRefresh?: () => void;
  refreshing?: boolean;
  back?: (() => void) | null;
  footer?: React.ReactNode;
  contentStyle?: StyleProp<ViewStyle>;
}) {
  return (
    <KeyboardAvoidingView style={S.screen} behavior={Platform.OS === 'web' ? undefined : 'padding'}>
      {title !== undefined && <Header title={title} subtitle={subtitle} right={right} onBack={back} />}
      {scroll ? (
        <ScrollView
          style={S.flex}
          contentContainerStyle={[S.pad, { paddingBottom: 32 }, contentStyle]}
          keyboardShouldPersistTaps="handled"
          refreshControl={onRefresh ? <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} colors={[C.primary]} /> : undefined}
        >
          {children}
        </ScrollView>
      ) : (
        <View style={[S.flex, contentStyle]}>{children}</View>
      )}
      {footer ? <View style={st.footer}>{footer}</View> : null}
    </KeyboardAvoidingView>
  );
}

export function Card({ children, style, onPress }: { children: React.ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void }) {
  if (onPress)
    return (
      <TouchableOpacity activeOpacity={0.85} onPress={onPress} style={[st.card, style]}>
        {children}
      </TouchableOpacity>
    );
  return <View style={[st.card, style]}>{children}</View>;
}

type BtnVariant = 'primary' | 'secondary' | 'danger' | 'outline' | 'ghost' | 'dark';
export function Button({
  title,
  onPress,
  variant = 'primary',
  loading,
  disabled,
  small,
  style,
  icon,
}: {
  title: string;
  onPress: () => void;
  variant?: BtnVariant;
  loading?: boolean;
  disabled?: boolean;
  small?: boolean;
  style?: StyleProp<ViewStyle>;
  icon?: string;
}) {
  const v = BTN[variant];
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      style={[st.btn, { backgroundColor: v.bg, borderColor: v.border }, small && st.btnSmall, (disabled || loading) && { opacity: 0.5 }, style]}
      accessibilityRole="button"
    >
      {loading ? (
        <ActivityIndicator color={v.fg} />
      ) : (
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
          {icon ? <Text style={[st.btnText, { color: v.fg }, small && { fontSize: 12 }]}>{icon}</Text> : null}
          <Text style={[st.btnText, { color: v.fg, flexShrink: 1 }, small && { fontSize: 12 }]} numberOfLines={1}>
            {title}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
}
const BTN: Record<BtnVariant, { bg: string; fg: string; border: string }> = {
  primary: { bg: C.primary, fg: C.white, border: C.primary },
  secondary: { bg: C.primarySoft, fg: C.primary, border: C.primaryBorder },
  danger: { bg: C.redSoft, fg: C.accent, border: '#FCA5A5' },
  outline: { bg: C.white, fg: C.text, border: C.inputBorder },
  ghost: { bg: 'transparent', fg: C.primary, border: 'transparent' },
  dark: { bg: C.ink, fg: C.white, border: C.ink },
};

export function Chip({ label, active, onPress }: { label: string; active?: boolean; onPress?: () => void }) {
  return (
    <TouchableOpacity onPress={onPress} style={[st.chip, active && st.chipActive]}>
      <Text style={[st.chipText, active && { color: C.white }]}>{label}</Text>
    </TouchableOpacity>
  );
}

export function ChipRow({ options, value, onChange, scroll = true }: { options: string[]; value: string; onChange: (v: string) => void; scroll?: boolean }) {
  const chips = options.map((o) => <Chip key={o} label={o} active={o === value} onPress={() => onChange(o)} />);
  if (!scroll) return <View style={S.wrap}>{chips}</View>;
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingRight: 8 }}>
      {chips}
    </ScrollView>
  );
}

export type Tone = 'green' | 'amber' | 'red' | 'blue' | 'gray' | 'purple';
const TONES: Record<Tone, { bg: string; fg: string }> = {
  green: { bg: '#DCFCE7', fg: '#166534' },
  amber: { bg: '#FEF3C7', fg: '#92400E' },
  red: { bg: '#FEE2E2', fg: '#991B1B' },
  blue: { bg: '#DBEAFE', fg: '#1E40AF' },
  gray: { bg: '#F3F4F6', fg: '#374151' },
  purple: { bg: '#EDE9FE', fg: '#5B21B6' },
};
export function Badge({ text, tone = 'gray' }: { text: string; tone?: Tone }) {
  const t = TONES[tone];
  return (
    <View style={[st.badge, { backgroundColor: t.bg }]}>
      <Text style={[st.badgeText, { color: t.fg }]}>{text}</Text>
    </View>
  );
}

export function statusTone(s: string): Tone {
  if (['Confirmed', 'Active', 'Approved', 'Paid', 'Resolved', 'Completed', 'Reward Credited', 'Refunded'].includes(s)) return 'green';
  if (['Rejected', 'Cancelled', 'Expired', 'Suspended', 'Failed', 'Closed'].includes(s)) return 'red';
  if (['Payment Pending', 'Additional Information Required', 'Waiting for Customer', 'Pending Approval', 'Pending', 'Refund Initiated', 'Cancellation Requested', 'Modification Requested'].includes(s)) return 'amber';
  if (['Under Review', 'In Progress', 'Awaiting Availability', 'Contacted'].includes(s)) return 'blue';
  return 'purple';
}

export function Field({ label, error, style, ...rest }: TextInputProps & { label?: string; error?: string | null }) {
  return (
    <View style={{ gap: 6 }}>
      {label ? <Text style={S.label}>{label}</Text> : null}
      <TextInput placeholderTextColor="#9CA3AF" style={[st.input, rest.multiline && { minHeight: 90, textAlignVertical: 'top' }, error ? { borderColor: C.accent } : null, style]} {...rest} />
      {error ? <Text style={{ color: C.accent, fontSize: 11, fontWeight: '600' }}>{error}</Text> : null}
    </View>
  );
}

export function ListRow({ icon, title, subtitle, onPress, right, danger }: { icon?: string; title: string; subtitle?: string; onPress?: () => void; right?: React.ReactNode; danger?: boolean }) {
  return (
    <TouchableOpacity disabled={!onPress} onPress={onPress} style={st.listRow}>
      {icon ? (
        <View style={st.listIcon}>
          <Text style={{ fontSize: 17 }}>{icon}</Text>
        </View>
      ) : null}
      <View style={{ flex: 1 }}>
        <Text style={[S.h3, { fontSize: 14 }, danger && { color: C.accent }]}>{title}</Text>
        {subtitle ? <Text style={S.small}>{subtitle}</Text> : null}
      </View>
      {right ?? (onPress ? <Text style={st.chev}>{ICONS.chevron}</Text> : null)}
    </TouchableOpacity>
  );
}

export function Section({ title, action, onAction, children }: { title: string; action?: string; onAction?: () => void; children?: React.ReactNode }) {
  return (
    <View style={{ gap: 10 }}>
      <View style={S.between}>
        <Text style={S.h2}>{title}</Text>
        {action ? (
          <TouchableOpacity onPress={onAction} hitSlop={10}>
            <Text style={S.link}>{action}</Text>
          </TouchableOpacity>
        ) : null}
      </View>
      {children}
    </View>
  );
}

export function Empty({ icon = 'ℹ️', title, body, action, onAction }: { icon?: string; title: string; body?: string; action?: string; onAction?: () => void }) {
  return (
    <Card style={{ alignItems: 'center', paddingVertical: 28 }}>
      <Text style={{ fontSize: 34 }}>{icon}</Text>
      <Text style={[S.h3, { textAlign: 'center' }]}>{title}</Text>
      {body ? <Text style={[S.body, { textAlign: 'center' }]}>{body}</Text> : null}
      {action && onAction ? <Button title={action} onPress={onAction} small style={{ marginTop: 8, paddingHorizontal: 18 }} /> : null}
    </Card>
  );
}

export function Stat({ label, value, color = C.ink, onPress }: { label: string; value: string | number; color?: string; onPress?: () => void }) {
  const inner = (
    <>
      <Text style={[st.statValue, { color }]} numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
      <Text style={[S.small, { textAlign: 'center', fontSize: 10.5 }]} numberOfLines={1} adjustsFontSizeToFit>
        {label}
      </Text>
    </>
  );
  if (onPress) {
    return (
      <TouchableOpacity activeOpacity={0.8} onPress={onPress} style={st.stat}>
        {inner}
      </TouchableOpacity>
    );
  }
  return <View style={st.stat}>{inner}</View>;
}

export function Progress({ value, max, color = C.primary }: { value: number; max: number; color?: string }) {
  const pct = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
  return (
    <View style={st.progressTrack}>
      <View style={[st.progressFill, { width: `${pct}%`, backgroundColor: color }]} />
    </View>
  );
}

export function KV({ k, v, bold }: { k: string; v?: string | number | null; bold?: boolean }) {
  return (
    <View style={[S.between, { paddingVertical: 4, alignItems: 'flex-start' }]}>
      <Text style={[S.body, { flex: 1 }]}>{k}</Text>
      <Text style={[S.body, { flex: 1.3, textAlign: 'right', color: C.text, fontWeight: bold ? '900' : '700' }]}>{v === undefined || v === null || v === '' ? '—' : String(v)}</Text>
    </View>
  );
}

export function Bullet({ text, icon = '•', color = C.primary }: { text: string; icon?: string; color?: string }) {
  return (
    <View style={{ flexDirection: 'row', gap: 8 }}>
      <Text style={{ color, fontWeight: '900' }}>{icon}</Text>
      <Text style={[S.body, { flex: 1 }]}>{text}</Text>
    </View>
  );
}

export function Stepper({ value, onChange, min = 0, max = 10, label }: { value: number; onChange: (n: number) => void; min?: number; max?: number; label: string }) {
  return (
    <View style={S.between}>
      <Text style={S.h3}>{label}</Text>
      <View style={S.row}>
        <TouchableOpacity onPress={() => onChange(Math.max(min, value - 1))} style={st.stepBtn}>
          <Text style={st.stepText}>−</Text>
        </TouchableOpacity>
        <Text style={[S.h3, { minWidth: 24, textAlign: 'center' }]}>{value}</Text>
        <TouchableOpacity onPress={() => onChange(Math.min(max, value + 1))} style={st.stepBtn}>
          <Text style={st.stepText}>+</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

export function Checkbox({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: React.ReactNode }) {
  return (
    <TouchableOpacity onPress={() => onChange(!checked)} style={[S.row, { alignItems: 'flex-start' }]}>
      <View style={[st.checkbox, checked && { backgroundColor: C.primary, borderColor: C.primary }]}>{checked ? <Text style={{ color: C.white, fontWeight: '900', fontSize: 12 }}>✓</Text> : null}</View>
      <View style={{ flex: 1 }}>{typeof label === 'string' ? <Text style={S.body}>{label}</Text> : label}</View>
    </TouchableOpacity>
  );
}

export function Toggle({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) {
  return (
    <TouchableOpacity onPress={() => onChange(!value)} style={[st.toggle, value && { backgroundColor: C.primary }]} accessibilityRole="switch" accessibilityState={{ checked: value }}>
      <View style={[st.knob, value && { alignSelf: 'flex-end' }]} />
    </TouchableOpacity>
  );
}

export function Stars({ value, onChange, size = 26 }: { value: number; onChange?: (n: number) => void; size?: number }) {
  return (
    <View style={S.row}>
      {[1, 2, 3, 4, 5].map((n) => (
        <TouchableOpacity key={n} disabled={!onChange} onPress={() => onChange?.(n)} hitSlop={4}>
          <Text style={{ fontSize: size, color: n <= value ? '#F59E0B' : '#D1D5DB' }}>★</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

export function Notice({ text, tone = 'blue' }: { text: string; tone?: Tone }) {
  const t = TONES[tone];
  return (
    <View style={{ backgroundColor: t.bg, borderRadius: 12, padding: 12 }}>
      <Text style={{ color: t.fg, fontSize: 12, fontWeight: '600', lineHeight: 18 }}>{text}</Text>
    </View>
  );
}

export const st = StyleSheet.create({
  header: {
    backgroundColor: C.white,
    paddingHorizontal: 12,
    paddingVertical: 10,
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },
  backBtn: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F3F4F6' },
  backText: { fontSize: 28, lineHeight: 30, color: C.ink, fontWeight: '600', marginTop: -2 },
  headerTitle: { fontSize: 17, fontWeight: '900', color: C.ink },
  footer: { padding: 12, backgroundColor: C.white, borderTopWidth: 1, borderTopColor: C.border },
  card: { backgroundColor: C.card, borderRadius: 18, padding: 16, borderWidth: 1, borderColor: C.border, gap: 6 },
  btn: { paddingVertical: 13, paddingHorizontal: 14, borderRadius: 12, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  btnSmall: { paddingVertical: 8, paddingHorizontal: 10, borderRadius: 10 },
  btnText: { fontWeight: '800', fontSize: 14 },
  chip: { backgroundColor: C.white, borderWidth: 1, borderColor: C.inputBorder, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999 },
  chipActive: { backgroundColor: C.primary, borderColor: C.primary },
  chipText: { fontSize: 12, fontWeight: '700', color: '#374151' },
  badge: { paddingHorizontal: 9, paddingVertical: 3, borderRadius: 999, alignSelf: 'flex-start' },
  badgeText: { fontSize: 10.5, fontWeight: '800' },
  input: { backgroundColor: '#F9FAFB', borderWidth: 1, borderColor: C.inputBorder, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 11, fontSize: 14, color: C.text },
  listRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  listIcon: { width: 38, height: 38, borderRadius: 12, backgroundColor: C.primarySoft, alignItems: 'center', justifyContent: 'center' },
  chev: { fontSize: 22, color: '#9CA3AF', fontWeight: '600' },
  stat: { flex: 1, alignSelf: 'stretch', justifyContent: 'center', backgroundColor: '#F9FAFB', borderRadius: 12, paddingVertical: 10, paddingHorizontal: 4, alignItems: 'center', borderWidth: 1, borderColor: C.border },
  statValue: { fontSize: 20, fontWeight: '900' },
  progressTrack: { height: 8, backgroundColor: '#E5E7EB', borderRadius: 999, overflow: 'hidden' },
  progressFill: { height: 8, borderRadius: 999 },
  stepBtn: { width: 34, height: 34, borderRadius: 10, borderWidth: 1, borderColor: C.inputBorder, alignItems: 'center', justifyContent: 'center', backgroundColor: C.white },
  stepText: { fontSize: 18, fontWeight: '800', color: C.ink },
  checkbox: { width: 20, height: 20, borderRadius: 6, borderWidth: 1.5, borderColor: '#9CA3AF', alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  toggle: { width: 46, height: 26, borderRadius: 13, backgroundColor: '#D1D5DB', padding: 3, justifyContent: 'center' },
  knob: { width: 20, height: 20, borderRadius: 10, backgroundColor: C.white },
});
