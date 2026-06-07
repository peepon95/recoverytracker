import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  SafeAreaView,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/colors';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { useExercises } from '@/hooks/useExercises';
import { useTodayLog } from '@/hooks/useTodayLog';
import { useStreak } from '@/hooks/useStreak';
import { useMilestones } from '@/hooks/useMilestones';
import { StreakDisplay } from '@/components/today/StreakDisplay';
import { ProgressBar } from '@/components/today/ProgressBar';
import { ExerciseCheckItem } from '@/components/today/ExerciseCheckItem';
import { DailyCompletionSheet } from '@/components/today/DailyCompletionSheet';
import { Card } from '@/components/ui/Card';

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const CARD_TONES = ['#DFF4FF', '#FFE7E0', '#E6EEFF', '#FFF2D9', '#E4F8D2', '#FBE8FF'];

export default function TodayScreen() {
  const { user } = useAuth();
  const { profile, recoveryPercent } = useProfile(user?.id);
  const { exercises } = useExercises(user?.id);
  const [selectedDate, setSelectedDate] = useState(getISODate(new Date()));
  const [sheetVisible, setSheetVisible] = useState(false);
  const [sheetStreak, setSheetStreak] = useState(0);
  const {
    logs,
    media,
    journalNote,
    completedCount,
    toggleExercise,
    saveNote,
    addMedia,
    saveJournalNote,
    addJournalMedia,
    refetch,
    loading,
  } = useTodayLog(user?.id, selectedDate);
  const { streak, refetch: refetchStreak } = useStreak(user?.id);
  const { checkStreakMilestones, checkRecoveryMilestones } = useMilestones(user?.id);

  const calendarDays = useMemo(() => {
    const center = parseISODate(selectedDate);
    return Array.from({ length: 7 }, (_, index) => {
      const date = addDays(center, index - 3);
      return {
        iso: getISODate(date),
        dayName: DAY_NAMES[date.getDay()],
        dayNumber: date.getDate(),
      };
    });
  }, [selectedDate]);

  const selectedDateLabel = useMemo(
    () =>
      parseISODate(selectedDate).toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
      }),
    [selectedDate]
  );

  const selectedWeekNumber = useMemo(
    () => getWeekNumberForDate(profile?.injury_date, selectedDate, profile?.current_week),
    [profile?.current_week, profile?.injury_date, selectedDate]
  );

  useEffect(() => {
    if (streak > 0) checkStreakMilestones(streak);
  }, [checkStreakMilestones, streak]);

  useEffect(() => {
    if (recoveryPercent > 0) checkRecoveryMilestones(recoveryPercent);
  }, [checkRecoveryMilestones, recoveryPercent]);

  const handleToggle = async (exerciseId: string, completed: boolean) => {
    const existingLog = logs.find((item) => item.exercise_id === exerciseId);
    const wasCompleted = existingLog?.completed ?? false;
    const completesDay =
      exercises.length > 0 &&
      completed &&
      !wasCompleted &&
      completedCount + 1 === exercises.length;

    await toggleExercise(exerciseId, completed);
    const nextStreak = await refetchStreak();

    if (completesDay) {
      setSheetStreak(nextStreak ?? streak);
      setSheetVisible(true);
    }
  };

  const onRefresh = async () => {
    await Promise.all([refetch(), refetchStreak()]);
  };

  const completionRate = exercises.length === 0 ? 0 : Math.round((completedCount / exercises.length) * 100);

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={
          <RefreshControl onRefresh={onRefresh} tintColor={Colors.primary} refreshing={loading} />
        }
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.headerLabel}>Daily Planner</Text>
            <Text style={styles.greeting}>Good {getTimeOfDay()}</Text>
            <Text style={styles.date}>{selectedDateLabel}</Text>
          </View>
          <View style={styles.completionBadge}>
            <Text style={styles.completionBadgeValue}>{completedCount}/{exercises.length || 0}</Text>
            <Text style={styles.completionBadgeLabel}>done</Text>
          </View>
        </View>

        <Card style={styles.calendarCard}>
          <View style={styles.calendarTopRow}>
            <Text style={styles.calendarTitle}>Plan your recovery week</Text>
            <TouchableOpacity
              onPress={() => setSelectedDate(getISODate(new Date()))}
              style={styles.todayPill}
            >
              <Text style={styles.todayPillText}>Today</Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.calendarRow}
          >
            {calendarDays.map((day) => {
              const isSelected = day.iso === selectedDate;
              const isToday = day.iso === getISODate(new Date());
              return (
                <TouchableOpacity
                  key={day.iso}
                  style={[
                    styles.calendarDay,
                    isSelected && styles.calendarDaySelected,
                    isToday && !isSelected && styles.calendarDayToday,
                  ]}
                  onPress={() => setSelectedDate(day.iso)}
                  activeOpacity={0.85}
                >
                  <Text style={[styles.calendarDayName, isSelected && styles.calendarDayTextSelected]}>
                    {day.dayName}
                  </Text>
                  <Text style={[styles.calendarDayNumber, isSelected && styles.calendarDayTextSelected]}>
                    {day.dayNumber}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </Card>

        <View style={styles.summaryRow}>
          <StreakDisplay streak={streak} />
          {profile ? (
            <View style={styles.progressWrap}>
              <ProgressBar
                percent={recoveryPercent}
                label={`Recovery — ${profile.injury_type}`}
              />
            </View>
          ) : null}
        </View>

        <Card style={styles.daySummaryCard}>
          <View style={styles.daySummaryHeader}>
            <View>
              <Text style={styles.daySummaryTitle}>Selected day</Text>
              <Text style={styles.daySummarySub}>{selectedDateLabel}</Text>
            </View>
            <View style={styles.daySummaryMetric}>
              <Ionicons name="sparkles-outline" size={16} color={Colors.primary} />
              <Text style={styles.daySummaryMetricText}>{completionRate}% complete</Text>
            </View>
          </View>
        </Card>

        <View>
          <Text style={styles.sectionTitle}>Exercises for this day</Text>
          {exercises.length === 0 ? (
            <Card style={styles.emptyCard}>
              <Text style={styles.emptyText}>
                No exercises yet. Add some in the Exercises tab to build your plan.
              </Text>
            </Card>
          ) : (
            exercises.map((exercise, index) => {
              const log = logs.find((item) => item.exercise_id === exercise.id);
              const exerciseMedia = media.filter((item) => item.exercise_id === exercise.id);

              return (
                <View
                  key={exercise.id}
                  style={[styles.exerciseToneWrap, { backgroundColor: CARD_TONES[index % CARD_TONES.length] }]}
                >
                  <ExerciseCheckItem
                    exercise={exercise}
                    userId={user?.id ?? ''}
                    log={log}
                    media={exerciseMedia}
                    onToggle={handleToggle}
                    onSaveNote={saveNote}
                    onUploadMedia={addMedia}
                  />
                </View>
              );
            })
          )}
        </View>
      </ScrollView>

      {user ? (
        <DailyCompletionSheet
          visible={sheetVisible}
          userId={user.id}
          streak={sheetStreak || streak}
          weekNumber={selectedWeekNumber}
          initialNote={journalNote}
          emphasizeVideo={Boolean((sheetStreak || streak) > 0 && (sheetStreak || streak) % 7 === 0)}
          onSaveMedia={addJournalMedia}
          onSaveNote={saveJournalNote}
          onClose={() => setSheetVisible(false)}
        />
      ) : null}
    </SafeAreaView>
  );
}

function addDays(date: Date, days: number) {
  const next = new Date(date);
  next.setDate(date.getDate() + days);
  return next;
}

function getISODate(date: Date) {
  const local = new Date(date);
  local.setMinutes(local.getMinutes() - local.getTimezoneOffset());
  return local.toISOString().split('T')[0];
}

function parseISODate(value: string) {
  return new Date(`${value}T00:00:00`);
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

function getTimeOfDay() {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FFF6F7' },
  scroll: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 32, gap: 14 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  headerLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FF7A99',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  greeting: { fontSize: 26, fontWeight: '800', color: Colors.text, marginTop: 4 },
  date: { fontSize: 13, color: Colors.textSecondary, marginTop: 2 },
  completionBadge: {
    backgroundColor: Colors.surface,
    borderRadius: 18,
    paddingHorizontal: 12,
    paddingVertical: 10,
    alignItems: 'center',
    minWidth: 66,
    borderWidth: 1,
    borderColor: '#FFD7E1',
  },
  completionBadgeValue: { color: Colors.text, fontWeight: '800', fontSize: 16 },
  completionBadgeLabel: { color: Colors.textSecondary, fontSize: 11, fontWeight: '600' },
  calendarCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 18,
  },
  calendarTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  calendarTitle: { fontSize: 16, fontWeight: '800', color: Colors.text },
  todayPill: {
    backgroundColor: '#FFF0F4',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  todayPillText: { color: '#FF6B8B', fontWeight: '700', fontSize: 12 },
  calendarRow: { gap: 10 },
  calendarDay: {
    width: 66,
    height: 82,
    borderRadius: 20,
    backgroundColor: '#F8FAFB',
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  calendarDaySelected: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  calendarDayToday: {
    borderColor: '#FF9BB3',
    backgroundColor: '#FFF6F8',
  },
  calendarDayName: { fontSize: 12, fontWeight: '700', color: Colors.textSecondary },
  calendarDayNumber: { fontSize: 22, fontWeight: '800', color: Colors.text },
  calendarDayTextSelected: { color: '#fff' },
  summaryRow: { gap: 12 },
  progressWrap: { marginTop: -2 },
  daySummaryCard: {
    backgroundColor: '#FFFDF8',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#FFE8B8',
  },
  daySummaryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  daySummaryTitle: { fontSize: 15, fontWeight: '800', color: Colors.text },
  daySummarySub: { fontSize: 13, color: Colors.textSecondary, marginTop: 2 },
  daySummaryMetric: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFF4D9',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 999,
  },
  daySummaryMetricText: { fontSize: 12, fontWeight: '700', color: '#9F6A00' },
  sectionTitle: { fontSize: 18, fontWeight: '800', color: Colors.text, marginBottom: 10 },
  emptyCard: { alignItems: 'center', paddingVertical: 24 },
  emptyText: { color: Colors.textSecondary, fontSize: 14, textAlign: 'center' },
  exerciseToneWrap: {
    borderRadius: 22,
    padding: 10,
    marginBottom: 12,
  },
});
