import React, { useEffect, useState } from 'react';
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
import { Exercise, ExerciseCategory, ExerciseFrequency } from '@/types';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

type ExerciseFormData = {
  name: string;
  category: ExerciseCategory;
  sets: number;
  reps: number;
  frequency: ExerciseFrequency;
};

interface AddExerciseFormProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (data: ExerciseFormData) => Promise<{ error?: Error | null }>;
  initialValues?: Exercise | null;
}

export function AddExerciseForm({ visible, onClose, onSubmit, initialValues }: AddExerciseFormProps) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<ExerciseCategory>('Stretching');
  const [sets, setSets] = useState('3');
  const [reps, setReps] = useState('10');
  const [frequency, setFrequency] = useState<ExerciseFrequency>('Daily');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const isEditing = Boolean(initialValues);

  const reset = (exercise?: Exercise | null) => {
    setName(exercise?.name ?? '');
    setCategory(exercise?.category ?? 'Stretching');
    setSets(String(exercise?.sets ?? 3));
    setReps(String(exercise?.reps ?? 10));
    setFrequency(exercise?.frequency ?? 'Daily');
    setError('');
  };

  useEffect(() => {
    if (!visible) return;
    reset(initialValues);
  }, [visible, initialValues]);

  const handleSubmit = async () => {
    if (!name.trim()) { setError('Exercise name is required.'); return; }
    setLoading(true);
    const { error: submitError } = await onSubmit({
      name: name.trim(),
      category,
      sets: parseInt(sets) || 3,
      reps: parseInt(reps) || 10,
      frequency,
    });
    setLoading(false);
    if (submitError) {
      setError(submitError.message ?? 'Unable to save exercise.');
      return;
    }
    reset(null);
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent={false} onRequestClose={onClose}>
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}>
          <Text style={styles.title}>{isEditing ? 'Edit Exercise' : 'Add Exercise'}</Text>
          <TouchableOpacity onPress={() => { reset(null); onClose(); }}>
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
            label={isEditing ? 'Save Changes' : 'Add Exercise'}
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
