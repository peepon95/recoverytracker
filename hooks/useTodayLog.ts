import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { DailyLog, MediaUpload } from '@/types';

export function useTodayLog(userId: string | undefined, selectedDate: string) {
  const [logs, setLogs] = useState<DailyLog[]>([]);
  const [media, setMedia] = useState<MediaUpload[]>([]);
  const [journalNote, setJournalNote] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchLogs = useCallback(async () => {
    if (!userId) {
      setLogs([]);
      setMedia([]);
      setJournalNote('');
      setLoading(false);
      return;
    }

    setLoading(true);

    const [logsRes, mediaRes, journalRes] = await Promise.all([
      supabase
        .from('daily_logs')
        .select('*, exercise:exercises(*)')
        .eq('user_id', userId)
        .eq('log_date', selectedDate),
      supabase
        .from('media_uploads')
        .select('*')
        .eq('user_id', userId)
        .eq('log_date', selectedDate),
      supabase
        .from('journal_entries')
        .select('notes')
        .eq('user_id', userId)
        .eq('log_date', selectedDate)
        .maybeSingle(),
    ]);

    setLogs(logsRes.data ?? []);
    setMedia(mediaRes.data ?? []);
    setJournalNote(journalRes.data?.notes ?? '');
    setLoading(false);
  }, [selectedDate, userId]);

  useEffect(() => { fetchLogs(); }, [fetchLogs]);

  const toggleExercise = async (exerciseId: string, completed: boolean) => {
    if (!userId) return;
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
        log_date: selectedDate,
        completed,
      });
    }
    await fetchLogs();
  };

  const saveNote = async (exerciseId: string, notes: string) => {
    if (!userId) return;
    await supabase
      .from('daily_logs')
      .upsert({
        user_id: userId,
        exercise_id: exerciseId,
        log_date: selectedDate,
        notes,
        completed: logs.find((l) => l.exercise_id === exerciseId)?.completed ?? false,
      }, { onConflict: 'user_id,exercise_id,log_date' });
    await fetchLogs();
  };

  const addMedia = async (
    exerciseId: string,
    storagePath: string,
    mediaType: 'photo' | 'video'
  ) => {
    if (!userId) return;
    await supabase.from('daily_logs').upsert({
      user_id: userId,
      exercise_id: exerciseId,
      log_date: selectedDate,
      completed: logs.find((l) => l.exercise_id === exerciseId)?.completed ?? false,
      notes: logs.find((l) => l.exercise_id === exerciseId)?.notes ?? null,
    }, { onConflict: 'user_id,exercise_id,log_date' });

    await supabase.from('media_uploads').insert({
      user_id: userId,
      exercise_id: exerciseId,
      log_date: selectedDate,
      storage_path: storagePath,
      media_type: mediaType,
    });
    await fetchLogs();
  };

  const ensureJournalEntry = async (weekNumber: number, notes?: string) => {
    if (!userId) return;
    await supabase.from('journal_entries').upsert(
      {
        user_id: userId,
        week_number: weekNumber,
        log_date: selectedDate,
        notes: notes ?? journalNote ?? '',
      },
      { onConflict: 'user_id,log_date' }
    );
  };

  const saveJournalNote = async (weekNumber: number, notes: string) => {
    if (!userId) return;
    await ensureJournalEntry(weekNumber, notes);
    await fetchLogs();
  };

  const addJournalMedia = async (
    weekNumber: number,
    storagePath: string,
    mediaType: 'photo' | 'video'
  ) => {
    if (!userId) return;
    await ensureJournalEntry(weekNumber);
    await supabase.from('media_uploads').insert({
      user_id: userId,
      exercise_id: null,
      log_date: selectedDate,
      storage_path: storagePath,
      media_type: mediaType,
    });
    await fetchLogs();
  };

  const completedCount = logs.filter((l) => l.completed).length;

  return {
    logs,
    media,
    journalNote,
    loading,
    completedCount,
    toggleExercise,
    saveNote,
    addMedia,
    saveJournalNote,
    addJournalMedia,
    refetch: fetchLogs,
  };
}
