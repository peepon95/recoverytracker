import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/colors';
import { Exercise } from '@/types';

interface ExerciseCardProps {
  exercise: Exercise;
  onEdit: (exercise: Exercise) => void;
  onDuplicate: (exercise: Exercise) => void;
  onDelete: (id: string) => Promise<void>;
}

export function ExerciseCard({ exercise, onEdit, onDuplicate, onDelete }: ExerciseCardProps) {
  const confirmDelete = () => {
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      return window.confirm(`Remove "${exercise.name}"?`);
    }

    return new Promise<boolean>((resolve) => {
      Alert.alert('Delete Exercise', `Remove "${exercise.name}"?`, [
        { text: 'Cancel', style: 'cancel', onPress: () => resolve(false) },
        { text: 'Delete', style: 'destructive', onPress: () => resolve(true) },
      ]);
    });
  };

  const handleDelete = async () => {
    const confirmed = await confirmDelete();
    if (!confirmed) return;
    await onDelete(exercise.id);
  };

  return (
    <View style={styles.container}>
      <View style={styles.left}>
        <View style={styles.categoryDot} />
        <View>
          <Text style={styles.name}>{exercise.name}</Text>
          <Text style={styles.meta}>
            {exercise.sets}×{exercise.reps} · {exercise.category} · {exercise.frequency}
          </Text>
        </View>
      </View>
      <View style={styles.actions}>
        <TouchableOpacity onPress={() => onDuplicate(exercise)} style={styles.actionBtn} hitSlop={8}>
          <Ionicons name="copy-outline" size={18} color={Colors.primary} />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => onEdit(exercise)} style={styles.actionBtn} hitSlop={8}>
          <Ionicons name="create-outline" size={18} color={Colors.textSecondary} />
        </TouchableOpacity>
        <TouchableOpacity onPress={handleDelete} style={styles.actionBtn} hitSlop={8}>
          <Ionicons name="trash-outline" size={18} color={Colors.error} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  left: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  categoryDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.primary,
  },
  name: { fontSize: 15, fontWeight: '600', color: Colors.text },
  meta: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 10, marginLeft: 12 },
  actionBtn: { padding: 4 },
});
