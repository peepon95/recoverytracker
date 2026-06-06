import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '@/constants/colors';
import { Card } from '@/components/ui/Card';

interface StreakDisplayProps {
  streak: number;
}

export function StreakDisplay({ streak }: StreakDisplayProps) {
  return (
    <Card style={styles.card}>
      <View style={styles.row}>
        <Text style={styles.flame}>🔥</Text>
        <View>
          <Text style={styles.count}>{streak} day{streak !== 1 ? 's' : ''}</Text>
          <Text style={styles.label}>current streak</Text>
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  flame: { fontSize: 32 },
  count: { fontSize: 22, fontWeight: '700', color: Colors.streak },
  label: { fontSize: 13, color: Colors.textSecondary, marginTop: 2 },
});
