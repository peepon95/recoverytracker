import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { MediaUpload } from '@/types';

export interface ProgressBoardWeek {
  weekNumber: number;
  startDate: string;
  endDate: string;
  media: MediaUpload[];
}

interface UseProgressBoardResult {
  weeks: ProgressBoardWeek[];
  totalMedia: number;
  totalWeeksLogged: number;
  loading: boolean;
  refetch: () => Promise<void>;
}

export function useProgressBoard(
  userId: string | undefined,
  injuryDate: string | undefined,
  currentWeek: number | undefined
): UseProgressBoardResult {
  const [weeks, setWeeks] = useState<ProgressBoardWeek[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchBoard = useCallback(async () => {
    if (!userId) {
      setWeeks([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const { data } = await supabase
      .from('media_uploads')
      .select('*')
      .eq('user_id', userId)
      .order('log_date', { ascending: false })
      .order('created_at', { ascending: false });

    const totalWeeks = Math.max(currentWeek ?? 1, 1);
    const mediaByWeek = new Map<number, MediaUpload[]>();

    (data ?? []).forEach((item) => {
      const weekNumber = getWeekNumberForDate(injuryDate, item.log_date, totalWeeks);
      const currentItems = mediaByWeek.get(weekNumber) ?? [];
      currentItems.push(item);
      mediaByWeek.set(weekNumber, currentItems);
    });

    const nextWeeks: ProgressBoardWeek[] = [];
    for (let weekNumber = totalWeeks; weekNumber >= 1; weekNumber--) {
      const range = getWeekRange(injuryDate, weekNumber);
      nextWeeks.push({
        weekNumber,
        startDate: range.startDate,
        endDate: range.endDate,
        media: (mediaByWeek.get(weekNumber) ?? []).sort((a, b) => {
          const dateCompare = a.log_date.localeCompare(b.log_date);
          if (dateCompare !== 0) return dateCompare;
          return a.created_at.localeCompare(b.created_at);
        }),
      });
    }

    setWeeks(nextWeeks);
    setLoading(false);
  }, [currentWeek, injuryDate, userId]);

  useEffect(() => {
    fetchBoard();
  }, [fetchBoard]);

  const totalMedia = weeks.reduce((sum, week) => sum + week.media.length, 0);
  const totalWeeksLogged = weeks.filter((week) => week.media.length > 0).length;

  return {
    weeks,
    totalMedia,
    totalWeeksLogged,
    loading,
    refetch: fetchBoard,
  };
}

function getWeekNumberForDate(
  injuryDate: string | undefined,
  selectedDate: string,
  fallbackWeek = 1
) {
  if (!injuryDate) return fallbackWeek;

  const start = parseISODate(injuryDate);
  const target = parseISODate(selectedDate);
  const diffDays = Math.floor((target.getTime() - start.getTime()) / 86400000);
  if (diffDays < 0) return 1;
  return Math.max(1, Math.floor(diffDays / 7) + 1);
}

function getWeekRange(injuryDate: string | undefined, weekNumber: number) {
  if (!injuryDate) {
    const now = new Date();
    const endDate = new Date(now);
    endDate.setDate(now.getDate() - (Math.max(weekNumber, 1) - 1) * 7);
    const startDate = new Date(endDate);
    startDate.setDate(endDate.getDate() - 6);
    return {
      startDate: toISODate(startDate),
      endDate: toISODate(endDate),
    };
  }

  const start = parseISODate(injuryDate);
  const weekStart = new Date(start);
  weekStart.setDate(start.getDate() + (weekNumber - 1) * 7);
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekStart.getDate() + 6);

  return {
    startDate: toISODate(weekStart),
    endDate: toISODate(weekEnd),
  };
}

function parseISODate(value: string) {
  return new Date(`${value}T00:00:00`);
}

function toISODate(date: Date) {
  const local = new Date(date);
  local.setMinutes(local.getMinutes() - local.getTimezoneOffset());
  return local.toISOString().split('T')[0];
}
