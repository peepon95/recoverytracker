import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView } from 'react-native';
import { router } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Colors } from '@/constants/colors';
import { Button } from '@/components/ui/Button';

const ONBOARDING_KEY = 'onboarding_draft';

type Choice = 'yes' | 'no' | null;

export default function Step3() {
  const [choice, setChoice] = useState<Choice>(null);

  const handleNext = async () => {
    if (choice === null) return;
    const prev = JSON.parse((await AsyncStorage.getItem(ONBOARDING_KEY)) ?? '{}');
    await AsyncStorage.setItem(
      ONBOARDING_KEY,
      JSON.stringify({ ...prev, had_surgery: choice === 'yes' })
    );
    router.push('/onboarding/step-4');
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <View style={styles.progress}>
          {[1, 2, 3, 4].map((n) => (
            <View key={n} style={[styles.dot, n <= 3 && styles.dotActive]} />
          ))}
        </View>

        <Text style={styles.step}>Step 3 of 4</Text>
        <Text style={styles.title}>Did you have surgery?</Text>
        <Text style={styles.sub}>This helps us tailor your recovery plan.</Text>

        <View style={styles.options}>
          <TouchableOpacity
            style={[styles.option, choice === 'yes' && styles.optionSelected]}
            onPress={() => setChoice('yes')}
            activeOpacity={0.8}
          >
            <Text style={styles.optionEmoji}>🏥</Text>
            <Text style={[styles.optionLabel, choice === 'yes' && styles.optionLabelSelected]}>
              Yes, I had surgery
            </Text>
            <Text style={styles.optionSub}>Post-operative recovery</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.option, choice === 'no' && styles.optionSelected]}
            onPress={() => setChoice('no')}
            activeOpacity={0.8}
          >
            <Text style={styles.optionEmoji}>🩹</Text>
            <Text style={[styles.optionLabel, choice === 'no' && styles.optionLabelSelected]}>
              No surgery
            </Text>
            <Text style={styles.optionSub}>Conservative / non-surgical treatment</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.btnRow}>
          <Button label="Back" variant="secondary" onPress={() => router.back()} style={styles.btnHalf} />
          <Button label="Continue" onPress={handleNext} disabled={choice === null} style={styles.btnHalf} />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  container: { flex: 1, paddingHorizontal: 24, paddingTop: 20, gap: 16 },
  progress: { flexDirection: 'row', gap: 6 },
  dot: { flex: 1, height: 4, borderRadius: 2, backgroundColor: Colors.border },
  dotActive: { backgroundColor: Colors.primary },
  step: { fontSize: 13, color: Colors.textSecondary, fontWeight: '500' },
  title: { fontSize: 26, fontWeight: '800', color: Colors.text },
  sub: { fontSize: 14, color: Colors.textSecondary },
  options: { flex: 1, gap: 14, justifyContent: 'center' },
  option: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 24,
    borderWidth: 2,
    borderColor: Colors.border,
    gap: 6,
    alignItems: 'center',
  },
  optionSelected: { borderColor: Colors.primary, backgroundColor: Colors.primaryLight },
  optionEmoji: { fontSize: 40 },
  optionLabel: { fontSize: 17, fontWeight: '700', color: Colors.text },
  optionLabelSelected: { color: Colors.primary },
  optionSub: { fontSize: 13, color: Colors.textSecondary },
  btnRow: { flexDirection: 'row', gap: 12, marginBottom: 24 },
  btnHalf: { flex: 1 },
});
