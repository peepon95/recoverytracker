import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { DailyLog, MediaUpload } from '@/types';

function todayISO() {
  return new Date().toISOString().split('T')[0];
}

export function useTodayLog(userId: string | undefined) {
  const [logs, setLogs] = useState<DailyLog[]>([]);
  const [media, setMedia] = useState<MediaUpload[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchLogs = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    const today = todayISO();

    const [logsRes, mediaRes] = await Promise.all([
      supabase
        .from('daily_logs')
        .select('*, exercise:exercises(*)')
        .eq('user_id', userId)
        .eq('log_date', today),
      supabase
        .from('media_uploads')
        .select('*')
        .eq('user_id', userId)
        .eq('log_date', today),
    ]);

    setLogs(logsRes.data ?? []);
    setMedia(mediaRes.data ?? []);
    setLoading(false);
  }, [userId]);

  useEffect(() => { fetchLogs(); }, [fetchLogs]);

  const toggleExercise = async (exerciseId: string, completed: boolean) => {
    if (!userId) return;
    const today = todayISO();
    const existing = logs.find((l) => l.exercise_id === exerciseId);

    if (existing) {
      await supabase
        .from('daily_logs')
        .update({ completed })
        .eq('id', existing.id);
    } else {
      await supabase.from('daily_logs').insert({
        user_id: userId,
        exercise_id: exerciseId,
        log_date: today,
        completed,
      });
    }
    await fetchLogs();
  };

  const saveNote = async (exerciseId: string, notes: string) => {
    if (!userId) return;
    const today = todayISO();
    await supabase
      .from('daily_logs')
      .upsert({
        user_id: userId,
        exercise_id: exerciseId,
        log_date: today,
        notes,
        completed: logs.find((l) => l.exercise_id === exerciseId)?.completed ?? false,
      }, { onConflict: 'user_id,exercise_id,log_date' });
    await fetchLogs();
  };

  const addMedia = async (storagePath: string, mediaType: 'photo' | 'video') => {
    if (!userId) return;
    await supabase.from('media_uploads').insert({
      user_id: userId,
      log_date: todayISO(),
      storage_path: storagePath,
      media_type: mediaType,
    });
    await fetchLogs();
  };

  const completedCount = logs.filter((l) => l.completed).length;

  return { logs, media, loading, completedCount, toggleExercise, saveNote, addMedia, refetch: fetchLogs };
}
