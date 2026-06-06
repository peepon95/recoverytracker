import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  SafeAreaView,
  ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Colors } from '@/constants/colors';
import { RECOVERY_GOALS } from '@/constants/categories';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { OnboardingState, InjurySide } from '@/types';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

const ONBOARDING_KEY = 'onboarding_draft';

export default function Step4() {
  const { user } = useAuth();
  const { completeOnboarding } = useProfile(user?.id);
  const [goal, setGoal] = useState('');
  const [customGoal, setCustomGoal] = useState('');
  const [saving, setSaving] = useState(false);

  const selectPreset = (g: string) => {
    setGoal(g);
    setCustomGoal('');
  };

  const handleCustomGoalChange = (text: string) => {
    setCustomGoal(text);
    setGoal(text.trim() ? text.trim() : '');
  };

  const activeGoal = customGoal.trim() ? customGoal.trim() : goal;

  const handleFinish = async () => {
    if (!activeGoal) { Alert.alert('Pick a goal or write your own to continue.'); return; }

    setSaving(true);
    try {
      const draft = JSON.parse((await AsyncStorage.getItem(ONBOARDING_KEY)) ?? '{}');
      const data: OnboardingState = {
        injury_type: draft.injury_type ?? '',
        injury_side: (draft.injury_side ?? 'n/a') as InjurySide,
        injury_date: draft.injury_date ?? new Date().toISOString().split('T')[0],
        current_week: draft.current_week ?? 1,
        total_recovery_months: draft.total_recovery_months ?? 6,
        had_surgery: draft.had_surgery ?? false,
        recovery_goal: activeGoal,
      };
      const { error } = await completeOnboarding(data);
      if (error) throw error;
      await AsyncStorage.removeItem(ONBOARDING_KEY);
      router.replace('/(tabs)/today');
    } catch (e: any) {
      Alert.alert('Error', e?.message ?? 'Something went wrong. Try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.progress}>
          {[1, 2, 3, 4].map((n) => (
            <View key={n} style={[styles.dot, styles.dotActive]} />
          ))}
        </View>

        <Text style={styles.step}>Step 4 of 4</Text>
        <Text style={styles.title}>What's your recovery goal?</Text>
        <Text style={styles.sub}>This keeps you focused. You can change it later.</Text>

        <View style={styles.goals}>
          {RECOVERY_GOALS.map((g) => (
            <TouchableOpacity
              key={g}
              style={[styles.goalItem, goal === g && !customGoal && styles.goalItemSelected]}
              onPress={() => selectPreset(g)}
            >
              <Text style={[styles.goalText, goal === g && !customGoal && styles.goalTextSelected]}>{g}</Text>
              {goal === g && !customGoal ? <Text style={styles.check}>✓</Text> : null}
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.orLabel}>Or write your own</Text>
        <Input
          placeholder="e.g. Run a 5K by September"
          value={customGoal}
          onChangeText={handleCustomGoalChange}
          multiline
          numberOfLines={3}
          style={styles.customInput}
        />

        <View style={styles.btnRow}>
          <Button label="Back" variant="secondary" onPress={() => router.back()} style={styles.btnHalf} />
          <Button
            label={saving ? '' : "Let's go!"}
            onPress={handleFinish}
            disabled={!activeGoal || saving}
            loading={saving}
            style={styles.btnHalf}
          />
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
  sub: { fontSize: 14, color: Colors.textSecondary },
  goals: { gap: 10 },
  goalItem: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1.5,
    borderColor: Colors.border,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  goalItemSelected: { borderColor: Colors.primary, backgroundColor: Colors.primaryLight },
  goalText: { fontSize: 15, color: Colors.text, fontWeight: '500' },
  goalTextSelected: { color: Colors.primary, fontWeight: '700' },
  check: { fontSize: 16, color: Colors.primary },
  btnRow: { flexDirection: 'row', gap: 12, marginTop: 8 },
  btnHalf: { flex: 1 },
  orLabel: { fontSize: 13, fontWeight: '600', color: Colors.textSecondary, textAlign: 'center' },
  customInput: { minHeight: 80, textAlignVertical: 'top', paddingTop: 12 },
});
