import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/colors';
import { JournalEntry as JournalEntryType } from '@/types';
import { Card } from '@/components/ui/Card';
import { MediaThumbnail } from './MediaThumbnail';

interface JournalEntryProps {
  entry: JournalEntryType;
  onSaveNote: (date: string, note: string) => void;
}

export function JournalEntry({ entry, onSaveNote }: JournalEntryProps) {
  const [editing, setEditing] = useState(false);
  const [note, setNote] = useState(entry.notes);

  const completedExercises = (entry.logs ?? []).filter((l) => l.completed);
  const formattedDate = new Date(entry.log_date + 'T00:00:00').toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  const handleSave = () => {
    onSaveNote(entry.log_date, note);
    setEditing(false);
  };

  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.date}>{formattedDate}</Text>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{completedExercises.length} done</Text>
        </View>
      </View>

      {completedExercises.length > 0 && (
        <View style={styles.exerciseList}>
          {completedExercises.map((log) => (
            <View key={log.id} style={styles.exerciseRow}>
              <Ionicons name="checkmark-circle" size={14} color={Colors.primary} />
              <Text style={styles.exerciseName}>{log.exercise?.name ?? '—'}</Text>
            </View>
          ))}
        </View>
      )}

      {(entry.media ?? []).length > 0 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.mediaRow}
        >
          {(entry.media ?? []).map((m) => (
            <MediaThumbnail key={m.id} item={m} />
          ))}
        </ScrollView>
      )}

      <View style={styles.noteSection}>
        {editing ? (
          <>
            <TextInput
              style={styles.noteInput}
              value={note}
              onChangeText={setNote}
              multiline
              autoFocus
              placeholder="Write your notes…"
              placeholderTextColor={Colors.textTertiary}
            />
            <TouchableOpacity onPress={handleSave} style={styles.saveBtn}>
              <Text style={styles.saveBtnText}>Save</Text>
            </TouchableOpacity>
          </>
        ) : (
          <TouchableOpacity onPress={() => setEditing(true)} style={styles.noteDisplay}>
            <Text style={styles.noteText}>
              {entry.notes || 'Tap to add a note…'}
            </Text>
            <Ionicons name="pencil-outline" size={14} color={Colors.textSecondary} />
          </TouchableOpacity>
        )}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: 12 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  date: { fontSize: 15, fontWeight: '700', color: Colors.text },
  badge: {
    backgroundColor: Colors.primaryLight,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  badgeText: { fontSize: 12, fontWeight: '600', color: Colors.primary },
  exerciseList: { gap: 4, marginBottom: 10 },
  exerciseRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  exerciseName: { fontSize: 13, color: Colors.textSecondary },
  mediaRow: { marginBottom: 10 },
  noteSection: { borderTopWidth: 1, borderTopColor: Colors.border, paddingTop: 10 },
  noteDisplay: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  noteText: { flex: 1, fontSize: 13, color: Colors.textSecondary, lineHeight: 18 },
  noteInput: {
    fontSize: 13,
    color: Colors.text,
    minHeight: 60,
    textAlignVertical: 'top',
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    padding: 8,
    marginBottom: 8,
  },
  saveBtn: {
    alignSelf: 'flex-end',
    backgroundColor: Colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  saveBtnText: { color: '#fff', fontWeight: '600', fontSize: 13 },
});
