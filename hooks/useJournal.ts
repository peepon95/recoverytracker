import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { JournalEntry, DailyLog, MediaUpload } from '@/types';

export function useJournal(userId: string | undefined, weekNumber: number) {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchEntries = useCallback(async () => {
    if (!userId) return;
    setLoading(true);

    const { data: journalData } = await supabase
      .from('journal_entries')
      .select('*')
      .eq('user_id', userId)
      .eq('week_number', weekNumber)
      .order('log_date', { ascending: false });

    if (!journalData || journalData.length === 0) {
      setEntries([]);
      setLoading(false);
      return;
    }

    const dates = journalData.map((j) => j.log_date);

    const [logsRes, mediaRes] = await Promise.all([
      supabase
        .from('daily_logs')
        .select('*, exercise:exercises(*)')
        .eq('user_id', userId)
        .in('log_date', dates),
      supabase
        .from('media_uploads')
        .select('*')
        .eq('user_id', userId)
        .in('log_date', dates),
    ]);

    const logsByDate: Record<string, DailyLog[]> = {};
    const mediaByDate: Record<string, MediaUpload[]> = {};

    (logsRes.data ?? []).forEach((log) => {
      logsByDate[log.log_date] = [...(logsByDate[log.log_date] ?? []), log];
    });
    (mediaRes.data ?? []).forEach((m) => {
      mediaByDate[m.log_date] = [...(mediaByDate[m.log_date] ?? []), m];
    });

    setEntries(
      journalData.map((j) => ({
        ...j,
        logs: logsByDate[j.log_date] ?? [],
        media: mediaByDate[j.log_date] ?? [],
      }))
    );
    setLoading(false);
  }, [userId, weekNumber]);

  useEffect(() => { fetchEntries(); }, [fetchEntries]);

  const upsertNote = async (date: string, notes: string, week: number) => {
    if (!userId) return;
    await supabase.from('journal_entries').upsert(
      { user_id: userId, week_number: week, log_date: date, notes },
      { onConflict: 'user_id,log_date' }
    );
    await fetchEntries();
  };

  return { entries, loading, upsertNote, refetch: fetchEntries };
}
