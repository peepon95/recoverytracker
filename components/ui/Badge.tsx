import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { Colors } from '@/constants/colors';

type BadgeVariant = 'primary' | 'success' | 'warning' | 'streak' | 'badge';

interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
  style?: ViewStyle;
}

export function Badge({ label, variant = 'primary', style }: BadgeProps) {
  return (
    <View style={[styles.base, styles[variant], style]}>
      <Text style={[styles.text, styles[`${variant}Text` as keyof typeof styles]]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  primary: { backgroundColor: Colors.primaryLight },
  success: { backgroundColor: '#DCFCE7' },
  warning: { backgroundColor: '#FEF3C7' },
  streak: { backgroundColor: '#FFF0E6' },
  badge: { backgroundColor: '#EDE9FE' },
  text: { fontSize: 12, fontWeight: '600' },
  primaryText: { color: Colors.primary },
  successText: { color: '#16A34A' },
  warningText: { color: '#D97706' },
  streakText: { color: Colors.streak },
  badgeText: { color: Colors.badge },
});
