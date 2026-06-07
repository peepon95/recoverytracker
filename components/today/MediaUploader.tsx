import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Image,
  ScrollView,
  ActivityIndicator,
  Platform,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/colors';
import { MediaUpload } from '@/types';
import { uploadMedia, getMediaUrl } from '@/lib/storage';

interface MediaUploaderProps {
  userId: string;
  exerciseId: string;
  media: MediaUpload[];
  onUpload: (exerciseId: string, storagePath: string, type: 'photo' | 'video') => void;
}

export function MediaUploader({ userId, exerciseId, media, onUpload }: MediaUploaderProps) {
  const [uploading, setUploading] = useState(false);

  const pickMedia = async (type: 'photo' | 'video') => {
    if (Platform.OS !== 'web') {
      const cameraPermission = await ImagePicker.requestCameraPermissionsAsync();
      if (cameraPermission.status !== 'granted') {
        Alert.alert('Permission required', 'Please allow camera access to capture progress.');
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

    if (result.canceled || !result.assets?.[0]) return;

    try {
      setUploading(true);
      const path = await uploadMedia(result.assets[0].uri, userId, type);
      onUpload(exerciseId, path, type);
    } catch (e) {
      Alert.alert('Upload failed', 'Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const hasMedia = media.length > 0;

  return (
    <View style={styles.container}>
      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.uploadBtn}
          onPress={() => pickMedia('photo')}
          disabled={uploading}
        >
          <Ionicons name="camera-outline" size={18} color={Colors.primary} />
          <Text style={styles.uploadLabel}>Photo</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.uploadBtn}
          onPress={() => pickMedia('video')}
          disabled={uploading}
        >
          <Ionicons name="videocam-outline" size={18} color={Colors.primary} />
          <Text style={styles.uploadLabel}>Video</Text>
        </TouchableOpacity>
        {uploading ? <ActivityIndicator color={Colors.primary} /> : null}
      </View>

      {hasMedia ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.scroll}>
          {media.map((item) => (
            <View key={item.id} style={styles.thumb}>
              {item.media_type === 'photo' ? (
                <Image
                  source={{ uri: getMediaUrl(item.storage_path) }}
                  style={styles.thumbImg}
                  resizeMode="cover"
                />
              ) : (
                <View style={[styles.thumbImg, styles.videoThumb]}>
                  <Ionicons name="videocam" size={22} color="#fff" />
                </View>
              )}
            </View>
          ))}
        </ScrollView>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 10 },
  actions: { flexDirection: 'row', gap: 8, alignItems: 'center', flexWrap: 'wrap' },
  uploadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.primaryLight,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  uploadLabel: { fontSize: 13, fontWeight: '600', color: Colors.primary },
  scroll: { marginTop: 2 },
  thumb: { marginRight: 8 },
  thumbImg: {
    width: 68,
    height: 68,
    borderRadius: 12,
    overflow: 'hidden',
  },
  videoThumb: {
    backgroundColor: Colors.textSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
