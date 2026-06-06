import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/colors';
import { EXERCISE_CATEGORIES, EXERCISE_FREQUENCIES } from '@/constants/categories';
import { ExerciseCategory, ExerciseFrequency } from '@/types';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

interface AddExerciseFormProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (data: {
    name: string;
    category: ExerciseCategory;
    sets: number;
    reps: number;
    frequency: ExerciseFrequency;
  }) => Promise<unknown>;
}

export function AddExerciseForm({ visible, onClose, onSubmit }: AddExerciseFormProps) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<ExerciseCategory>('Stretching');
  const [sets, setSets] = useState('3');
  const [reps, setReps] = useState('10');
  const [frequency, setFrequency] = useState<ExerciseFrequency>('Daily');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const reset = () => {
    setName(''); setSets('3'); setReps('10');
    setCategory('Stretching'); setFrequency('Daily'); setError('');
  };

  const handleSubmit = async () => {
    if (!name.trim()) { setError('Exercise name is required.'); return; }
    setLoading(true);
    await onSubmit({
      name: name.trim(),
      category,
      sets: parseInt(sets) || 3,
      reps: parseInt(reps) || 10,
      frequency,
    });
    setLoading(false);
    reset();
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}>
          <Text style={styles.title}>Add Exercise</Text>
          <TouchableOpacity onPress={() => { reset(); onClose(); }}>
            <Ionicons name="close" size={24} color={Colors.text} />
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">
          <Input
            label="Exercise Name"
            placeholder="e.g. Quad Sets"
            value={name}
            onChangeText={(t) => { setName(t); setError(''); }}
            error={error}
          />

          <Text style={styles.sectionLabel}>Category</Text>
          <View style={styles.chips}>
            {EXERCISE_CATEGORIES.map((c) => (
              <TouchableOpacity
                key={c}
                style={[styles.chip, category === c && styles.chipSelected]}
                onPress={() => setCategory(c)}
              >
                <Text style={[styles.chipText, category === c && styles.chipTextSelected]}>
                  {c}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.row}>
            <Input
              label="Sets"
              value={sets}
              onChangeText={setSets}
              keyboardType="number-pad"
              containerStyle={{ flex: 1 }}
            />
            <Input
              label="Reps"
              value={reps}
              onChangeText={setReps}
              keyboardType="number-pad"
              containerStyle={{ flex: 1 }}
            />
          </View>

          <Text style={styles.sectionLabel}>Frequency</Text>
          <View style={styles.chips}>
            {EXERCISE_FREQUENCIES.map((f) => (
              <TouchableOpacity
                key={f}
                style={[styles.chip, frequency === f && styles.chipSelected]}
                onPress={() => setFrequency(f)}
              >
                <Text style={[styles.chipText, frequency === f && styles.chipTextSelected]}>
                  {f}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Button
            label="Add Exercise"
            onPress={handleSubmit}
            loading={loading}
            style={styles.submit}
          />
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingBottom: 12,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  title: { fontSize: 18, fontWeight: '700', color: Colors.text },
  form: { padding: 20, gap: 16 },
  sectionLabel: { fontSize: 14, fontWeight: '600', color: Colors.text },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  chipSelected: { borderColor: Colors.primary, backgroundColor: Colors.primaryLight },
  chipText: { fontSize: 13, color: Colors.textSecondary, fontWeight: '500' },
  chipTextSelected: { color: Colors.primary, fontWeight: '600' },
  row: { flexDirection: 'row', gap: 12 },
  submit: { marginTop: 8 },
});
