import React, { useState } from 'react';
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
import { useJournal } from '@/hooks/useJournal';
import { useMilestones } from '@/hooks/useMilestones';
import { WeekNavigator } from '@/components/progress/WeekNavigator';
import { JournalEntry } from '@/components/progress/JournalEntry';
import { MilestoneBadge } from '@/components/progress/MilestoneBadge';
import { ProgressBar } from '@/components/today/ProgressBar';
import { Card } from '@/components/ui/Card';

export default function ProgressScreen() {
  const { user } = useAuth();
  const { profile, recoveryPercent } = useProfile(user?.id);
  const [viewWeek, setViewWeek] = useState(profile?.current_week ?? 1);
  const { entries, loading, upsertNote, refetch } = useJournal(user?.id, viewWeek);
  const { milestones } = useMilestones(user?.id);

  const maxWeek = profile?.current_week ?? 1;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={
          <RefreshControl onRefresh={refetch} tintColor={Colors.primary} refreshing={loading} />
        }
      >
        <Text style={styles.screenTitle}>Progress</Text>

        {/* Recovery bar */}
        {profile && (
          <ProgressBar
            percent={recoveryPercent}
            label={`Week ${profile.current_week} of ${profile.total_recovery_months * 4} · ${profile.injury_type}`}
          />
        )}

        {/* Milestones */}
        {milestones.length > 0 && (
          <View>
            <Text style={styles.sectionTitle}>Milestones</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {milestones.map((m) => (
                <MilestoneBadge key={m.id} milestone={m} />
              ))}
            </ScrollView>
          </View>
        )}

        {/* Week nav */}
        <WeekNavigator
          currentWeek={viewWeek}
          maxWeek={maxWeek}
          onPrev={() => setViewWeek((w) => Math.max(1, w - 1))}
          onNext={() => setViewWeek((w) => Math.min(maxWeek, w + 1))}
        />

        {/* Journal entries */}
        {entries.length === 0 ? (
          <Card style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>No entries for Week {viewWeek}</Text>
            <Text style={styles.emptyText}>
              Complete exercises on the Today tab to create journal entries.
            </Text>
          </Card>
        ) : (
          entries.map((entry) => (
            <JournalEntry
              key={entry.id}
              entry={entry}
              onSaveNote={(date, note) => upsertNote(date, note, viewWeek)}
            />
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  scroll: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 32, gap: 14 },
  screenTitle: { fontSize: 26, fontWeight: '800', color: Colors.text },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: Colors.text, marginBottom: 10 },
  emptyCard: { alignItems: 'center', paddingVertical: 28, gap: 6 },
  emptyTitle: { fontSize: 15, fontWeight: '700', color: Colors.text },
  emptyText: { fontSize: 13, color: Colors.textSecondary, textAlign: 'center', lineHeight: 18 },
});
