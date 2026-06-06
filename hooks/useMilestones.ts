import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { Milestone, MilestoneType } from '@/types';
import { MILESTONE_LABELS } from '@/constants/categories';

export function useMilestones(userId: string | undefined) {
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchMilestones = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    const { data } = await supabase
      .from('milestones')
      .select('*')
      .eq('user_id', userId)
      .order('achieved_at', { ascending: false });
    setMilestones(data ?? []);
    setLoading(false);
  }, [userId]);

  useEffect(() => { fetchMilestones(); }, [fetchMilestones]);

  const awardIfNew = useCallback(async (type: MilestoneType) => {
    if (!userId) return false;
    const already = milestones.some((m) => m.type === type);
    if (already) return false;

    const description = MILESTONE_LABELS[type]?.label ?? type;
    const { error } = await supabase.from('milestones').insert({
      user_id: userId,
      type,
      description,
    });
    if (!error) await fetchMilestones();
    return !error;
  }, [userId, milestones, fetchMilestones]);

  const checkStreakMilestones = useCallback(async (streak: number) => {
    const thresholds: Array<[number, MilestoneType]> = [
      [3, 'streak_3'], [7, 'streak_7'], [14, 'streak_14'], [30, 'streak_30'],
    ];
    for (const [threshold, type] of thresholds) {
      if (streak >= threshold) await awardIfNew(type);
    }
  }, [awardIfNew]);

  const checkRecoveryMilestones = useCallback(async (percent: number) => {
    const thresholds: Array<[number, MilestoneType]> = [
      [25, 'recovery_25'], [50, 'recovery_50'], [75, 'recovery_75'], [100, 'recovery_100'],
    ];
    for (const [threshold, type] of thresholds) {
      if (percent >= threshold) await awardIfNew(type);
    }
  }, [awardIfNew]);

  const checkWeekComplete = useCallback(async (weekNumber: number) => {
    // Check if all exercises were completed at least once this week
    if (!userId) return;
    const today = new Date();
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay());
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);

    const { data: exercises } = await supabase
      .from('exercises')
      .select('id')
      .eq('user_id', userId);

    if (!exercises || exercises.length === 0) return;

    const { data: completedLogs } = await supabase
      .from('daily_logs')
      .select('exercise_id')
      .eq('user_id', userId)
      .eq('completed', true)
      .gte('log_date', startOfWeek.toISOString().split('T')[0])
      .lte('log_date', endOfWeek.toISOString().split('T')[0]);

    const completedIds = new Set((completedLogs ?? []).map((l) => l.exercise_id));
    const allDone = exercises.every((e) => completedIds.has(e.id));

    if (allDone) await awardIfNew('week_complete');
  }, [userId, awardIfNew]);

  return {
    milestones,
    loading,
    checkStreakMilestones,
    checkRecoveryMilestones,
    checkWeekComplete,
    refetch: fetchMilestones,
  };
}
