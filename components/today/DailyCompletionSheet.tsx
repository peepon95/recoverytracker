import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/colors';
import { uploadMedia } from '@/lib/storage';

interface DailyCompletionSheetProps {
  visible: boolean;
  userId: string;
  streak: number;
  weekNumber: number;
  initialNote: string;
  emphasizeVideo: boolean;
  onSaveMedia: (weekNumber: number, storagePath: string, type: 'photo' | 'video') => Promise<void>;
  onSaveNote: (weekNumber: number, note: string) => Promise<void>;
  onClose: () => void;
}

export function DailyCompletionSheet({
  visible,
  userId,
  streak,
  weekNumber,
  initialNote,
  emphasizeVideo,
  onSaveMedia,
  onSaveNote,
  onClose,
}: DailyCompletionSheetProps) {
  const [note, setNote] = useState(initialNote);
  const [showNoteInput, setShowNoteInput] = useState(false);
  const [loading, setLoading] = useState<'photo' | 'video' | 'note' | null>(null);

  useEffect(() => {
    if (!visible) {
      setShowNoteInput(false);
      setLoading(null);
      return;
    }
    setNote(initialNote);
  }, [initialNote, visible]);

  const handleCapture = async (type: 'photo' | 'video') => {
    try {
      setLoading(type);

      if (Platform.OS !== 'web') {
        const permission = await ImagePicker.requestCameraPermissionsAsync();
        if (permission.status !== 'granted') {
          Alert.alert('Permission required', 'Please allow camera access to capture your progress.');
          setLoading(null);
          return;
        }
      }

      const result = Platform.OS === 'web'
        ? await ImagePicker.launchImageLibraryAsync({
            mediaTypes: type === 'photo'
              ? ImagePicker.MediaTypeOptions.Images
              : ImagePicker.MediaTypeOptions.Videos,
            quality: 0.8,
            allowsEditing: false,
          })
        : await ImagePicker.launchCameraAsync({
            mediaTypes: type === 'photo'
              ? ImagePicker.MediaTypeOptions.Images
              : ImagePicker.MediaTypeOptions.Videos,
            quality: 0.8,
            allowsEditing: false,
            videoMaxDuration: 30,
          });

      if (result.canceled || !result.assets?.[0]) {
        setLoading(null);
        return;
      }

      const path = await uploadMedia(result.assets[0].uri, userId, type);
      await onSaveMedia(weekNumber, path, type);
      onClose();
    } catch (error) {
      Alert.alert('Save failed', 'Could not save your check-in. Please try again.');
    } finally {
      setLoading(null);
    }
  };

  const handleSaveNote = async () => {
    if (!note.trim()) {
      onClose();
      return;
    }

    try {
      setLoading('note');
      await onSaveNote(weekNumber, note.trim());
      onClose();
    } catch (error) {
      Alert.alert('Save failed', 'Could not save your note. Please try again.');
    } finally {
      setLoading(null);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.overlay}>
        <Pressable style={styles.backdrop} onPress={onClose} />
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <ScrollView
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.celebrationRow}>
              <View style={styles.badge}>
                <Ionicons name="sparkles" size={20} color="#F59E0B" />
              </View>
              <View style={styles.badge}>
                <Ionicons name="flame" size={20} color={Colors.streak} />
              </View>
              <View style={styles.badge}>
                <Ionicons name="trophy" size={20} color="#FF7A59" />
              </View>
            </View>

            <Text style={styles.title}>You showed up today!</Text>
            <Text style={styles.subtitle}>
              {streak} day{streak === 1 ? '' : 's'} streak. Keep stacking those small wins.
            </Text>

            <TouchableOpacity
              style={[styles.optionCard, emphasizeVideo && styles.optionCardHighlight]}
              onPress={() => handleCapture('video')}
              disabled={loading !== null}
              activeOpacity={0.88}
            >
              <View style={styles.optionCardRow}>
                <View style={styles.optionIconWrap}>
                  <Text style={styles.optionEmoji}>📹</Text>
                </View>
                <View style={styles.optionTextWrap}>
                  <Text style={styles.optionTitle}>
                    {emphasizeVideo
                      ? 'Weekly check-in — show us how far you’ve come.'
                      : 'Record a short clip of your movement or range of motion'}
                  </Text>
                  <Text style={styles.optionSub}>
                    Capture a few seconds for your progress timeline.
                  </Text>
                </View>
                {loading === 'video' ? <ActivityIndicator color={Colors.primary} /> : null}
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.optionCard}
              onPress={() => handleCapture('photo')}
              disabled={loading !== null}
              activeOpacity={0.88}
            >
              <View style={styles.optionCardRow}>
                <View style={styles.optionIconWrap}>
                  <Text style={styles.optionEmoji}>📸</Text>
                </View>
                <View style={styles.optionTextWrap}>
                  <Text style={styles.optionTitle}>Take a photo of the injury area</Text>
                  <Text style={styles.optionSub}>
                    Save a visual check-in for today&apos;s journal entry.
                  </Text>
                </View>
                {loading === 'photo' ? <ActivityIndicator color={Colors.primary} /> : null}
              </View>
            </TouchableOpacity>

            <View style={styles.optionCard}>
              <TouchableOpacity
                style={styles.noteHeader}
                onPress={() => setShowNoteInput((value) => !value)}
                disabled={loading !== null}
                activeOpacity={0.88}
              >
                <View style={styles.optionIconWrap}>
                  <Text style={styles.optionEmoji}>✍️</Text>
                </View>
                <View style={styles.optionTextWrap}>
                  <Text style={styles.optionTitle}>
                    Add a quick note — how it felt, any wins, pain level
                  </Text>
                  <Text style={styles.optionSub}>
                    A few lines now make the progress tab much more useful later.
                  </Text>
                </View>
              </TouchableOpacity>

              {showNoteInput ? (
                <View style={styles.noteComposer}>
                  <TextInput
                    style={styles.noteInput}
                    placeholder="How did today feel?"
                    placeholderTextColor={Colors.textTertiary}
                    multiline
                    value={note}
                    onChangeText={setNote}
                    autoFocus
                  />
                  <View style={styles.noteActions}>
                    <TouchableOpacity
                      style={styles.secondaryBtn}
                      onPress={() => setShowNoteInput(false)}
                      disabled={loading !== null}
                    >
                      <Text style={styles.secondaryBtnText}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.primaryBtn}
                      onPress={handleSaveNote}
                      disabled={loading !== null}
                    >
                      {loading === 'note' ? (
                        <ActivityIndicator color="#fff" />
                      ) : (
                        <Text style={styles.primaryBtnText}>Save note</Text>
                      )}
                    </TouchableOpacity>
                  </View>
                </View>
              ) : null}
            </View>

            <TouchableOpacity style={styles.skipRow} onPress={onClose} activeOpacity={0.8}>
              <Text style={styles.skipText}>Skip for today</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: Colors.overlay,
    justifyContent: 'flex-end',
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  sheet: {
    backgroundColor: '#FFF9FB',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: Platform.OS === 'ios' ? 24 : 18,
    maxHeight: '82%',
  },
  handle: {
    width: 44,
    height: 5,
    borderRadius: 999,
    backgroundColor: '#F3C9D6',
    alignSelf: 'center',
    marginBottom: 14,
  },
  content: { gap: 12 },
  celebrationRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
    marginBottom: 4,
  },
  badge: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: Colors.text,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: 6,
  },
  optionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 14,
    borderWidth: 1,
    borderColor: '#F3E0E7',
    gap: 10,
  },
  optionCardRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  optionCardHighlight: {
    borderColor: '#FFB347',
    backgroundColor: '#FFF7E8',
  },
  optionIconWrap: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: '#FFF3F7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionEmoji: { fontSize: 20 },
  optionTextWrap: { flex: 1 },
  optionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.text,
    lineHeight: 20,
  },
  optionSub: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 4,
    lineHeight: 18,
  },
  noteHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  noteComposer: {
    marginTop: 4,
    gap: 10,
  },
  noteInput: {
    minHeight: 96,
    borderRadius: 16,
    backgroundColor: '#FFF8FA',
    borderWidth: 1,
    borderColor: '#F3D9E2',
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: Colors.text,
    textAlignVertical: 'top',
  },
  noteActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
  },
  secondaryBtn: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: '#FFF0F4',
  },
  secondaryBtnText: {
    color: '#E05B84',
    fontWeight: '700',
    fontSize: 13,
  },
  primaryBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: Colors.primary,
    minWidth: 88,
    alignItems: 'center',
  },
  primaryBtnText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 13,
  },
  skipRow: {
    alignItems: 'center',
    paddingVertical: 10,
  },
  skipText: {
    color: Colors.textSecondary,
    fontSize: 14,
    fontWeight: '600',
  },
});
