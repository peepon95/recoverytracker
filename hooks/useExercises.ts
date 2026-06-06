import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { Exercise, ExerciseCategory, ExerciseFrequency } from '@/types';

export function useExercises(userId: string | undefined) {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchExercises = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    const { data } = await supabase
      .from('exercises')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    setExercises(data ?? []);
    setLoading(false);
  }, [userId]);

  useEffect(() => { fetchExercises(); }, [fetchExercises]);

  const addExercise = async (exercise: {
    name: string;
    category: ExerciseCategory;
    sets: number;
    reps: number;
    frequency: ExerciseFrequency;
  }) => {
    if (!userId) return { error: new Error('No user') };
    const { error } = await supabase.from('exercises').insert({
      user_id: userId,
      ...exercise,
    });
    if (!error) await fetchExercises();
    return { error };
  };

  const deleteExercise = async (id: string) => {
    const { error } = await supabase.from('exercises').delete().eq('id', id);
    if (!error) setExercises((prev) => prev.filter((e) => e.id !== id));
    return { error };
  };

  return { exercises, loading, addExercise, deleteExercise, refetch: fetchExercises };
}
