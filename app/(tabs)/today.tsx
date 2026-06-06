import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  SafeAreaView,
} from 'react-native';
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
import { MediaUploader } from '@/components/today/MediaUploader';
import { Card } from '@/components/ui/Card';

export default function TodayScreen() {
  const { user } = useAuth();
  const { profile, recoveryPercent } = useProfile(user?.id);
  const { exercises } = useExercises(user?.id);
  const { logs, media, completedCount, toggleExercise, saveNote, addMedia, refetch } =
    useTodayLog(user?.id);
  const { streak, refetch: refetchStreak } = useStreak(user?.id);
  const { checkStreakMilestones, checkRecoveryMilestones } = useMilestones(user?.id);

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  useEffect(() => {
    if (streak > 0) checkStreakMilestones(streak);
  }, [streak]);

  useEffect(() => {
    if (recoveryPercent > 0) checkRecoveryMilestones(recoveryPercent);
  }, [recoveryPercent]);

  const handleToggle = async (exerciseId: string, completed: boolean) => {
    await toggleExercise(exerciseId, completed);
    await refetchStreak();
  };

  const onRefresh = async () => {
    await Promise.all([refetch(), refetchStreak()]);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={
          <RefreshControl onRefresh={onRefresh} tintColor={Colors.primary} refreshing={false} />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Good {getTimeOfDay()}, 👋</Text>
            <Text style={styles.date}>{today}</Text>
          </View>
          <View style={styles.completionBadge}>
            <Text style={styles.completionText}>
              {completedCount}/{exercises.length}
            </Text>
          </View>
        </View>

        {/* Streak */}
        <StreakDisplay streak={streak} />

        {/* Recovery progress */}
        {profile && (
          <ProgressBar
            percent={recoveryPercent}
            label={`Recovery — ${profile.injury_type}`}
          />
        )}

        {/* Exercise checklist */}
        <View>
          <Text style={styles.sectionTitle}>Today's Exercises</Text>
          {exercises.length === 0 ? (
            <Card style={styles.emptyCard}>
              <Text style={styles.emptyText}>
                No exercises yet. Add some in the Exercises tab!
              </Text>
            </Card>
          ) : (
            exercises.map((ex) => {
              const log = logs.find((l) => l.exercise_id === ex.id);
              return (
                <ExerciseCheckItem
                  key={ex.id}
                  exercise={ex}
                  log={log}
                  onToggle={handleToggle}
                  onSaveNote={saveNote}
                />
              );
            })
          )}
        </View>

        {/* Media */}
        {user && (
          <Card>
            <Text style={styles.sectionLabel}>Today's Photos & Videos</Text>
            <MediaUploader
              userId={user.id}
              media={media}
              onUpload={addMedia}
            />
          </Card>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function getTimeOfDay() {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  scroll: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 32, gap: 14 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  greeting: { fontSize: 22, fontWeight: '800', color: Colors.text },
  date: { fontSize: 13, color: Colors.textSecondary, marginTop: 2 },
  completionBadge: {
    backgroundColor: Colors.primary,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    minWidth: 52,
    alignItems: 'center',
  },
  completionText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: Colors.text, marginBottom: 10 },
  sectionLabel: { fontSize: 14, fontWeight: '600', color: Colors.text, marginBottom: 12 },
  emptyCard: { alignItems: 'center', paddingVertical: 24 },
  emptyText: { color: Colors.textSecondary, fontSize: 14, textAlign: 'center' },
});
