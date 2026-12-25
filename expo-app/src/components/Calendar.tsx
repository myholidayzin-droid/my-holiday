import React, { useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { C, S } from '../theme';
import { isPeak, parseISO, toISO, todayISO } from '../lib/api';

const WD = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

/** Date-range calendar built from plain Views. Tap once for check-in, again for check-out. */
export function RangeCalendar({ start, end, onChange, minDate = todayISO() }: { start: string; end: string; onChange: (start: string, end: string) => void; minDate?: string }) {
  const init = start ? parseISO(start) : new Date();
  const [month, setMonth] = useState(new Date(init.getFullYear(), init.getMonth(), 1));
  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const cells: (string | null)[] = Array(first.getDay()).fill(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(toISO(new Date(month.getFullYear(), month.getMonth(), d)));
  while (cells.length % 7) cells.push(null);

  const pick = (iso: string) => {
    if (!start || (start && end) || iso <= start) onChange(iso, '');
    else onChange(start, iso);
  };

  return (
    <View style={{ gap: 8 }}>
      <View style={S.between}>
        <TouchableOpacity onPress={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))} hitSlop={10} style={{ padding: 6 }}>
          <Text style={{ fontSize: 22, color: C.primary, fontWeight: '800' }}>‹</Text>
        </TouchableOpacity>
        <Text style={S.h3}>{month.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</Text>
        <TouchableOpacity onPress={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))} hitSlop={10} style={{ padding: 6 }}>
          <Text style={{ fontSize: 22, color: C.primary, fontWeight: '800' }}>›</Text>
        </TouchableOpacity>
      </View>
      <View style={{ flexDirection: 'row' }}>
        {WD.map((w, i) => (
          <Text key={i} style={{ flex: 1, textAlign: 'center', fontSize: 11, fontWeight: '800', color: C.muted }}>
            {w}
          </Text>
        ))}
      </View>
      {Array.from({ length: cells.length / 7 }, (_, r) => (
        <View key={r} style={{ flexDirection: 'row' }}>
          {cells.slice(r * 7, r * 7 + 7).map((iso, i) => {
            if (!iso) return <View key={i} style={{ flex: 1, height: 38 }} />;
            const disabled = iso < minDate;
            const isEdge = iso === start || iso === end;
            const inRange = start && end && iso > start && iso < end;
            const peak = isPeak(iso);
            return (
              <TouchableOpacity
                key={i}
                disabled={disabled}
                onPress={() => pick(iso)}
                style={{ flex: 1, height: 38, alignItems: 'center', justifyContent: 'center', backgroundColor: inRange ? C.primarySoft : 'transparent', borderRadius: isEdge ? 10 : 0 }}
              >
                <View style={{ width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: isEdge ? C.primary : 'transparent' }}>
                  <Text style={{ fontSize: 13, fontWeight: isEdge ? '900' : '600', color: disabled ? '#D1D5DB' : isEdge ? C.white : peak ? C.accent : C.text }}>{parseISO(iso).getDate()}</Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      ))}
      <Text style={S.small}>Dates in red are peak season (20 Dec – 5 Jan). Tap check-in, then check-out.</Text>
    </View>
  );
}
