import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  LayoutAnimation,
  Platform,
  UIManager,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/colors';
import { Exercise, DailyLog } from '@/types';

if (Platform.OS === 'android') {
  UIManager.setLayoutAnimationEnabledExperimental?.(true);
}

interface ExerciseCheckItemProps {
  exercise: Exercise;
  log?: DailyLog;
  onToggle: (exerciseId: string, completed: boolean) => void;
  onSaveNote: (exerciseId: string, note: string) => void;
}

export function ExerciseCheckItem({
  exercise,
  log,
  onToggle,
  onSaveNote,
}: ExerciseCheckItemProps) {
  const [expanded, setExpanded] = useState(false);
  const [note, setNote] = useState(log?.notes ?? '');
  const completed = log?.completed ?? false;

  const toggle = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    onToggle(exercise.id, !completed);
  };

  const handleExpand = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpanded((v) => !v);
  };

  return (
    <View style={[styles.container, completed && styles.completedContainer]}>
      <View style={styles.row}>
        <TouchableOpacity onPress={toggle} style={styles.checkbox} activeOpacity={0.7}>
          <View style={[styles.check, completed && styles.checkDone]}>
            {completed && <Ionicons name="checkmark" size={14} color="#fff" />}
          </View>
        </TouchableOpacity>

        <View style={styles.info}>
          <Text style={[styles.name, completed && styles.nameDone]}>{exercise.name}</Text>
          <Text style={styles.meta}>
            {exercise.sets} sets × {exercise.reps} reps · {exercise.category}
          </Text>
        </View>

        <TouchableOpacity onPress={handleExpand} style={styles.noteBtn}>
          <Ionicons
            name={expanded ? 'chevron-up' : 'pencil-outline'}
            size={18}
            color={Colors.textSecondary}
          />
        </TouchableOpacity>
      </View>

      {expanded && (
        <View style={styles.noteArea}>
          <TextInput
            style={styles.noteInput}
            placeholder="Add a note…"
            placeholderTextColor={Colors.textTertiary}
            value={note}
            onChangeText={setNote}
            onBlur={() => onSaveNote(exercise.id, note)}
            multiline
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  completedContainer: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryLight,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  checkbox: { padding: 2 },
  check: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkDone: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  info: { flex: 1 },
  name: { fontSize: 15, fontWeight: '600', color: Colors.text },
  nameDone: { color: Colors.primaryDark },
  meta: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  noteBtn: { padding: 4 },
  noteArea: { marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: Colors.border },
  noteInput: {
    fontSize: 14,
    color: Colors.text,
    minHeight: 60,
    textAlignVertical: 'top',
  },
});
