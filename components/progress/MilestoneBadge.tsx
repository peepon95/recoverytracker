import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '@/constants/colors';
import { Milestone } from '@/types';
import { MILESTONE_LABELS } from '@/constants/categories';

interface MilestoneBadgeProps {
  milestone: Milestone;
}

export function MilestoneBadge({ milestone }: MilestoneBadgeProps) {
  const meta = MILESTONE_LABELS[milestone.type] ?? { label: milestone.description, icon: '🏅' };
  const date = new Date(milestone.achieved_at).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });

  return (
    <View style={styles.container}>
      <Text style={styles.icon}>{meta.icon}</Text>
      <Text style={styles.label}>{meta.label}</Text>
      <Text style={styles.date}>{date}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 12,
    width: 100,
    marginRight: 10,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 4,
  },
  icon: { fontSize: 28 },
  label: { fontSize: 11, fontWeight: '600', color: Colors.text, textAlign: 'center' },
  date: { fontSize: 10, color: Colors.textSecondary },
});
