import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/colors';

interface WeekNavigatorProps {
  currentWeek: number;
  maxWeek: number;
  onPrev: () => void;
  onNext: () => void;
}

export function WeekNavigator({ currentWeek, maxWeek, onPrev, onNext }: WeekNavigatorProps) {
  return (
    <View style={styles.container}>
      <TouchableOpacity
        onPress={onPrev}
        disabled={currentWeek <= 1}
        style={[styles.arrow, currentWeek <= 1 && styles.disabled]}
      >
        <Ionicons name="chevron-back" size={20} color={Colors.primary} />
      </TouchableOpacity>

      <Text style={styles.label}>Week {currentWeek}</Text>

      <TouchableOpacity
        onPress={onNext}
        disabled={currentWeek >= maxWeek}
        style={[styles.arrow, currentWeek >= maxWeek && styles.disabled]}
      >
        <Ionicons name="chevron-forward" size={20} color={Colors.primary} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    paddingVertical: 8,
  },
  arrow: {
    backgroundColor: Colors.primaryLight,
    borderRadius: 8,
    padding: 6,
  },
  disabled: { opacity: 0.3 },
  label: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.text,
    minWidth: 80,
    textAlign: 'center',
  },
});
