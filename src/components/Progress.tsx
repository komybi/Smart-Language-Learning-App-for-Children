import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '@/contexts/ThemeContext';

export function ProgressBar({ progress, color, height = 12 }: { progress: number; color?: string; height?: number }) {
  const { colors } = useTheme();
  const pct = Math.max(0, Math.min(1, progress));
  return (
    <View style={[styles.track, { backgroundColor: colors.primarySoft, height, borderRadius: height / 2 }]}>
      <View style={[styles.fill, { width: `${pct * 100}%`, backgroundColor: color || colors.primary, borderRadius: height / 2 }]} />
    </View>
  );
}

export function StatPill({ emoji, label, value }: { emoji: string; label: string; value: string | number }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.pill, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <Text style={styles.pillEmoji}>{emoji}</Text>
      <Text style={[styles.pillValue, { color: colors.text }]}>{value}</Text>
      <Text style={[styles.pillLabel, { color: colors.textMuted }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  track: { width: '100%', overflow: 'hidden' },
  fill: { height: '100%' },
  pill: { flex: 1, alignItems: 'center', paddingVertical: 14, borderRadius: 18, borderWidth: 1, marginHorizontal: 4 },
  pillEmoji: { fontSize: 22, marginBottom: 4 },
  pillValue: { fontSize: 20, fontWeight: '900' },
  pillLabel: { fontSize: 12, fontWeight: '600', marginTop: 2 },
});
