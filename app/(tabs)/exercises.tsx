import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  SafeAreaView,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/colors';
import { useAuth } from '@/hooks/useAuth';
import { useExercises } from '@/hooks/useExercises';
import { ExerciseCard } from '@/components/exercises/ExerciseCard';
import { AddExerciseForm } from '@/components/exercises/AddExerciseForm';
import { Card } from '@/components/ui/Card';
import { Exercise } from '@/types';

export default function ExercisesScreen() {
  const { user } = useAuth();
  const {
    exercises,
    loading,
    addExercise,
    updateExercise,
    duplicateExercise,
    deleteExercise,
    refetch,
  } = useExercises(user?.id);
  const [showForm, setShowForm] = useState(false);
  const [editingExercise, setEditingExercise] = useState<Exercise | null>(null);

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingExercise(null);
  };

  const handleOpenCreate = () => {
    setEditingExercise(null);
    setShowForm(true);
  };

  const handleOpenEdit = (exercise: Exercise) => {
    setEditingExercise(exercise);
    setShowForm(true);
  };

  const handleSubmit = async (data: {
    name: string;
    category: Exercise['category'];
    sets: number;
    reps: number;
    frequency: Exercise['frequency'];
  }) => {
    if (editingExercise) {
      return updateExercise(editingExercise.id, data);
    }
    return addExercise(data);
  };

  const handleDelete = async (id: string) => {
    const { error } = await deleteExercise(id);
    if (error) {
      Alert.alert('Delete failed', error.message ?? 'Unable to delete exercise.');
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.title}>Exercises</Text>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={handleOpenCreate}
          activeOpacity={0.8}
        >
          <Ionicons name="add" size={22} color="#fff" />
          <Text style={styles.addBtnText}>Add</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl onRefresh={refetch} tintColor={Colors.primary} refreshing={loading} />
        }
      >
        {exercises.length === 0 ? (
          <Card style={styles.emptyCard}>
            <Ionicons name="barbell-outline" size={40} color={Colors.textTertiary} />
            <Text style={styles.emptyTitle}>No exercises yet</Text>
            <Text style={styles.emptyText}>Tap + Add to create your first exercise.</Text>
          </Card>
        ) : (
          exercises.map((ex) => (
            <ExerciseCard
              key={ex.id}
              exercise={ex}
              onEdit={handleOpenEdit}
              onDuplicate={duplicateExercise}
              onDelete={handleDelete}
            />
          ))
        )}
      </ScrollView>

      <AddExerciseForm
        visible={showForm}
        onClose={handleCloseForm}
        onSubmit={handleSubmit}
        initialValues={editingExercise}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
  },
  title: { fontSize: 26, fontWeight: '800', color: Colors.text },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.primary,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  addBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  list: { paddingHorizontal: 16, paddingBottom: 32 },
  emptyCard: { alignItems: 'center', paddingVertical: 40, gap: 10, marginTop: 16 },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: Colors.text },
  emptyText: { fontSize: 13, color: Colors.textSecondary, textAlign: 'center' },
});
