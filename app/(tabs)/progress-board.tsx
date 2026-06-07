import React, { useMemo, useState } from 'react';
import {
  FlatList,
  ListRenderItemInfo,
  RefreshControl,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/colors';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { useProgressBoard, ProgressBoardWeek } from '@/hooks/useProgressBoard';
import { useStreak } from '@/hooks/useStreak';
import { MediaThumbnail } from '@/components/progress/MediaThumbnail';
import { FullscreenMediaViewer } from '@/components/progress/FullscreenMediaViewer';
import { Card } from '@/components/ui/Card';
import { MediaUpload } from '@/types';

const PAGE_SIZE = 8;

export default function ProgressBoardScreen() {
  const { user } = useAuth();
  const { profile } = useProfile(user?.id);
  const { streak } = useStreak(user?.id);
  const { weeks, totalMedia, totalWeeksLogged, loading, refetch } = useProgressBoard(
    user?.id,
    profile?.injury_date,
    profile?.current_week
  );
  const [expandedWeeks, setExpandedWeeks] = useState<Record<number, boolean>>({});
  const [visibleWeeks, setVisibleWeeks] = useState(PAGE_SIZE);
  const [viewerItems, setViewerItems] = useState<MediaUpload[]>([]);
  const [viewerIndex, setViewerIndex] = useState(0);
  const [viewerVisible, setViewerVisible] = useState(false);

  const recentWeekWithMedia = useMemo(
    () => weeks.find((week) => week.media.length > 0)?.weekNumber ?? null,
    [weeks]
  );

  const displayedWeeks = useMemo(() => weeks.slice(0, visibleWeeks), [visibleWeeks, weeks]);

  const toggleWeek = (weekNumber: number) => {
    setExpandedWeeks((current) => ({
      ...current,
      [weekNumber]: !isExpanded(current, weekNumber, recentWeekWithMedia),
    }));
  };

  const openViewer = (items: MediaUpload[], index: number) => {
    setViewerItems(items);
    setViewerIndex(index);
    setViewerVisible(true);
  };

  const renderWeek = ({ item }: ListRenderItemInfo<ProgressBoardWeek>) => {
    const expanded = isExpanded(expandedWeeks, item.weekNumber, recentWeekWithMedia);
    const hasMedia = item.media.length > 0;

    return (
      <Card style={styles.weekCard}>
        <TouchableOpacity
          style={styles.weekHeader}
          activeOpacity={0.85}
          onPress={() => toggleWeek(item.weekNumber)}
        >
          <View style={styles.weekHeaderTextWrap}>
            <Text style={styles.weekTitle}>
              Week {item.weekNumber} · {formatRange(item.startDate, item.endDate)}
            </Text>
            <Text style={styles.weekSub}>
              {hasMedia
                ? `${item.media.length} moment${item.media.length === 1 ? '' : 's'} captured`
                : 'Tap to open this chapter'}
            </Text>
          </View>

          <View style={styles.weekHeaderRight}>
            {hasMedia ? (
              <View style={styles.countBadge}>
                <Text style={styles.countBadgeText}>{item.media.length}</Text>
              </View>
            ) : null}
            <Ionicons
              name={expanded ? 'chevron-up' : 'chevron-down'}
              size={18}
              color={Colors.textSecondary}
            />
          </View>
        </TouchableOpacity>

        {expanded ? (
          hasMedia ? (
            <FlatList
              data={item.media}
              horizontal
              showsHorizontalScrollIndicator={false}
              keyExtractor={(mediaItem) => mediaItem.id}
              contentContainerStyle={styles.mediaRow}
              initialNumToRender={6}
              windowSize={3}
              renderItem={({ item: mediaItem, index }) => (
                <MediaThumbnail
                  item={mediaItem}
                  onPress={() => openViewer(item.media, index)}
                />
              )}
            />
          ) : (
            <View style={styles.placeholder}>
              <Ionicons name="images-outline" size={18} color={Colors.textTertiary} />
              <Text style={styles.placeholderText}>No media this week</Text>
            </View>
          )
        ) : null}
      </Card>
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      <FlatList
        data={displayedWeeks}
        keyExtractor={(item) => String(item.weekNumber)}
        renderItem={renderWeek}
        onEndReached={() => {
          if (visibleWeeks < weeks.length) {
            setVisibleWeeks((current) => Math.min(current + PAGE_SIZE, weeks.length));
          }
        }}
        onEndReachedThreshold={0.35}
        contentContainerStyle={styles.list}
        initialNumToRender={PAGE_SIZE}
        windowSize={5}
        refreshControl={
          <RefreshControl onRefresh={refetch} tintColor={Colors.primary} refreshing={loading} />
        }
        ListHeaderComponent={
          <View style={styles.headerWrap}>
            <Text style={styles.eyebrow}>Progress Board</Text>
            <Text style={styles.title}>Your recovery highlight reel</Text>
            <Text style={styles.subtitle}>
              Every photo and video you&apos;ve captured, organized into weekly chapters.
            </Text>

            <View style={styles.summaryRow}>
              <SummaryCard label="Weeks logged" value={String(totalWeeksLogged)} icon="calendar-outline" />
              <SummaryCard label="Media captured" value={String(totalMedia)} icon="images-outline" />
              <SummaryCard label="Current streak" value={String(streak)} icon="flame-outline" />
            </View>
          </View>
        }
        ListEmptyComponent={
          <Card style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>No check-ins yet</Text>
            <Text style={styles.emptyText}>
              Complete an exercise and save a photo or video to start building your board.
            </Text>
          </Card>
        }
      />

      <FullscreenMediaViewer
        visible={viewerVisible}
        items={viewerItems}
        initialIndex={viewerIndex}
        onClose={() => setViewerVisible(false)}
      />
    </SafeAreaView>
  );
}

function SummaryCard({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon: keyof typeof Ionicons.glyphMap;
}) {
  return (
    <View style={styles.summaryCard}>
      <View style={styles.summaryIconWrap}>
        <Ionicons name={icon} size={18} color={Colors.primary} />
      </View>
      <Text style={styles.summaryValue}>{value}</Text>
      <Text style={styles.summaryLabel}>{label}</Text>
    </View>
  );
}

function isExpanded(
  expandedWeeks: Record<number, boolean>,
  weekNumber: number,
  recentWeekWithMedia: number | null
) {
  if (weekNumber in expandedWeeks) {
    return expandedWeeks[weekNumber];
  }
  return recentWeekWithMedia === weekNumber;
}

function formatRange(startDate: string, endDate: string) {
  const start = parseISODate(startDate);
  const end = parseISODate(endDate);
  const startLabel = start.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  const endLabel = end.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  return `${startLabel} – ${endLabel}`;
}

function parseISODate(value: string) {
  return new Date(`${value}T00:00:00`);
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FBF8FF' },
  list: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 36,
    gap: 12,
  },
  headerWrap: {
    marginBottom: 18,
  },
  eyebrow: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: '#7C6AE6',
    marginBottom: 6,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: Colors.text,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
    color: Colors.textSecondary,
    marginTop: 6,
  },
  summaryRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 18,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 14,
    borderWidth: 1,
    borderColor: '#EEE7FF',
    minHeight: 118,
  },
  summaryIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#F3EEFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  summaryValue: {
    fontSize: 22,
    fontWeight: '800',
    color: Colors.text,
  },
  summaryLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginTop: 4,
  },
  weekCard: {
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EEE7FF',
    marginBottom: 12,
  },
  weekHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  weekHeaderTextWrap: { flex: 1 },
  weekTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.text,
  },
  weekSub: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  weekHeaderRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  countBadge: {
    minWidth: 28,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: '#F3EEFF',
    alignItems: 'center',
  },
  countBadgeText: {
    color: '#6D5BD0',
    fontWeight: '800',
    fontSize: 12,
  },
  mediaRow: {
    paddingTop: 12,
    paddingBottom: 2,
  },
  placeholder: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingTop: 12,
  },
  placeholderText: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  emptyCard: {
    alignItems: 'center',
    paddingVertical: 30,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.text,
  },
  emptyText: {
    fontSize: 13,
    lineHeight: 18,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: 6,
  },
});
