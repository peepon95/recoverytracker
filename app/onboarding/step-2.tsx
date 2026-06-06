import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  SafeAreaView,
} from 'react-native';
import { router } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Colors } from '@/constants/colors';
import { InjurySide } from '@/types';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

const ONBOARDING_KEY = 'onboarding_draft';
const SIDES: { value: InjurySide; label: string }[] = [
  { value: 'left', label: 'Left' },
  { value: 'right', label: 'Right' },
  { value: 'both', label: 'Both' },
  { value: 'n/a', label: 'N/A' },
];

export default function Step2() {
  const [side, setSide] = useState<InjurySide>('n/a');
  const [injuryDate, setInjuryDate] = useState('');
  const [currentWeek, setCurrentWeek] = useState('1');
  const [totalMonths, setTotalMonths] = useState('6');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const e: Record<string, string> = {};
    if (!injuryDate.trim()) e.date = 'Please enter the injury date.';
    else {
      const d = new Date(injuryDate);
      if (isNaN(d.getTime())) e.date = 'Use format YYYY-MM-DD.';
    }
    const w = parseInt(currentWeek);
    if (isNaN(w) || w < 1) e.week = 'Enter week number (≥1).';
    const m = parseInt(totalMonths);
    if (isNaN(m) || m < 1 || m > 60) e.months = 'Enter months (1–60).';
    return e;
  };

  const handleNext = async () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }

    const prev = JSON.parse((await AsyncStorage.getItem(ONBOARDING_KEY)) ?? '{}');
    await AsyncStorage.setItem(
      ONBOARDING_KEY,
      JSON.stringify({
        ...prev,
        injury_side: side,
        injury_date: injuryDate,
        current_week: parseInt(currentWeek),
        total_recovery_months: parseInt(totalMonths),
      })
    );
    router.push('/onboarding/step-3');
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.progress}>
          {[1, 2, 3, 4].map((n) => (
            <View key={n} style={[styles.dot, n <= 2 && styles.dotActive]} />
          ))}
        </View>

        <Text style={styles.step}>Step 2 of 4</Text>
        <Text style={styles.title}>Recovery details</Text>

        <Text style={styles.label}>Affected side</Text>
        <View style={styles.sideRow}>
          {SIDES.map(({ value, label }) => (
            <TouchableOpacity
              key={value}
              style={[styles.sideBtn, side === value && styles.sideBtnActive]}
              onPress={() => setSide(value)}
            >
              <Text style={[styles.sideBtnText, side === value && styles.sideBtnTextActive]}>
                {label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Input
          label="Date of injury"
          placeholder="YYYY-MM-DD"
          value={injuryDate}
          onChangeText={(t) => { setInjuryDate(t); setErrors((e) => ({ ...e, date: '' })); }}
          error={errors.date}
          keyboardType={Platform.OS === 'ios' ? 'numbers-and-punctuation' : 'default'}
        />

        <Input
          label="Current recovery week"
          placeholder="e.g. 3"
          value={currentWeek}
          onChangeText={(t) => { setCurrentWeek(t); setErrors((e) => ({ ...e, week: '' })); }}
          error={errors.week}
          keyboardType="number-pad"
        />

        <Input
          label="Total recovery duration (months)"
          placeholder="e.g. 6"
          value={totalMonths}
          onChangeText={(t) => { setTotalMonths(t); setErrors((e) => ({ ...e, months: '' })); }}
          error={errors.months}
          keyboardType="number-pad"
        />

        <View style={styles.btnRow}>
          <Button label="Back" variant="secondary" onPress={() => router.back()} style={styles.btnHalf} />
          <Button label="Continue" onPress={handleNext} style={styles.btnHalf} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  container: { paddingHorizontal: 24, paddingTop: 20, paddingBottom: 32, gap: 16 },
  progress: { flexDirection: 'row', gap: 6 },
  dot: { flex: 1, height: 4, borderRadius: 2, backgroundColor: Colors.border },
  dotActive: { backgroundColor: Colors.primary },
  step: { fontSize: 13, color: Colors.textSecondary, fontWeight: '500' },
  title: { fontSize: 26, fontWeight: '800', color: Colors.text },
  label: { fontSize: 14, fontWeight: '600', color: Colors.text },
  sideRow: { flexDirection: 'row', gap: 8 },
  sideBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
    alignItems: 'center',
  },
  sideBtnActive: { borderColor: Colors.primary, backgroundColor: Colors.primaryLight },
  sideBtnText: { fontSize: 14, color: Colors.textSecondary, fontWeight: '500' },
  sideBtnTextActive: { color: Colors.primary, fontWeight: '700' },
  btnRow: { flexDirection: 'row', gap: 12, marginTop: 8 },
  btnHalf: { flex: 1 },
});
