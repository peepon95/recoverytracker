import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '@/constants/colors';
import { Card } from '@/components/ui/Card';

interface ProgressBarProps {
  percent: number;
  label?: string;
}

export function ProgressBar({ percent, label = 'Recovery Progress' }: ProgressBarProps) {
  const clamped = Math.min(100, Math.max(0, percent));

  return (
    <Card>
      <View style={styles.header}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.percent}>{clamped}%</Text>
      </View>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${clamped}%` }]} />
      </View>
      <Text style={styles.sub}>
        {clamped < 100 ? `${100 - clamped}% remaining` : 'Full recovery reached! 🎉'}
      </Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  label: { fontSize: 14, fontWeight: '600', color: Colors.text },
  percent: { fontSize: 14, fontWeight: '700', color: Colors.primary },
  track: {
    height: 10,
    backgroundColor: Colors.primaryLight,
    borderRadius: 6,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    backgroundColor: Colors.primary,
    borderRadius: 6,
  },
  sub: { fontSize: 12, color: Colors.textSecondary, marginTop: 6 },
});
