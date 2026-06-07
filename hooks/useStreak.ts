import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/lib/supabase';

export function useStreak(userId: string | undefined) {
  const [streak, setStreak] = useState(0);
  const [loading, setLoading] = useState(true);

  const computeStreak = useCallback(async () => {
    if (!userId) return 0;
    setLoading(true);

    // Get all distinct dates where at least one exercise was completed
    const { data } = await supabase
      .from('daily_logs')
      .select('log_date')
      .eq('user_id', userId)
      .eq('completed', true)
      .order('log_date', { ascending: false });

    if (!data || data.length === 0) {
      setStreak(0);
      setLoading(false);
      return 0;
    }

    const uniqueDates = [...new Set(data.map((d) => d.log_date))].sort().reverse();
    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

    // Streak must include today or yesterday to be active
    if (uniqueDates[0] !== today && uniqueDates[0] !== yesterday) {
      setStreak(0);
      setLoading(false);
      return 0;
    }

    let count = 1;
    for (let i = 1; i < uniqueDates.length; i++) {
      const curr = new Date(uniqueDates[i - 1]);
      const prev = new Date(uniqueDates[i]);
      const diffDays = Math.round((curr.getTime() - prev.getTime()) / 86400000);
      if (diffDays === 1) {
        count++;
      } else {
        break;
      }
    }

    setStreak(count);
    setLoading(false);
    return count;
  }, [userId]);

  useEffect(() => { computeStreak(); }, [computeStreak]);

  return { streak, loading, refetch: computeStreak };
}
