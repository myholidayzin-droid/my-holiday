import React, { useMemo } from 'react';
import { View } from 'react-native';
import { encodeQR } from '../lib/qr';

/** Renders a QR code with plain Views (no native SVG dependency). */
export function QRCode({ value, size = 160, color = '#000', background = '#fff' }: { value: string; size?: number; color?: string; background?: string }) {
  const matrix = useMemo(() => {
    try {
      return encodeQR(value);
    } catch {
      return null;
    }
  }, [value]);
  if (!matrix) return null;
  const quiet = 2;
  const n = matrix.length + quiet * 2;
  const cell = Math.floor(size / n);
  const dim = cell * n;
  return (
    <View style={{ width: dim, height: dim, backgroundColor: background, padding: cell * quiet }}>
      {matrix.map((row, y) => (
        <View key={y} style={{ flexDirection: 'row', height: cell }}>
          {row.map((dark, x) => (
            <View key={x} style={{ width: cell, height: cell, backgroundColor: dark ? color : background }} />
          ))}
        </View>
      ))}
    </View>
  );
}
