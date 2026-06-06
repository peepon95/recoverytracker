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
  media: MediaUpload[];
  onUpload: (storagePath: string, type: 'photo' | 'video') => void;
}

export function MediaUploader({ userId, media, onUpload }: MediaUploaderProps) {
  const [uploading, setUploading] = useState(false);

  const pickMedia = async (type: 'photo' | 'video') => {
    if (Platform.OS !== 'web') {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission required', 'Please allow access to your photo library.');
        return;
      }
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: type === 'photo'
        ? ImagePicker.MediaTypeOptions.Images
        : ImagePicker.MediaTypeOptions.Videos,
      quality: 0.8,
      allowsEditing: false,
    });

    if (result.canceled || !result.assets?.[0]) return;

    try {
      setUploading(true);
      const path = await uploadMedia(result.assets[0].uri, userId, type);
      onUpload(path, type);
    } catch (e) {
      Alert.alert('Upload failed', 'Please try again.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.uploadBtn}
          onPress={() => pickMedia('photo')}
          disabled={uploading}
        >
          <Ionicons name="camera-outline" size={20} color={Colors.primary} />
          <Text style={styles.uploadLabel}>Photo</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.uploadBtn}
          onPress={() => pickMedia('video')}
          disabled={uploading}
        >
          <Ionicons name="videocam-outline" size={20} color={Colors.primary} />
          <Text style={styles.uploadLabel}>Video</Text>
        </TouchableOpacity>
        {uploading && <ActivityIndicator color={Colors.primary} />}
      </View>

      {media.length > 0 && (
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
                  <Ionicons name="videocam" size={24} color="#fff" />
                </View>
              )}
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 12 },
  actions: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  uploadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.primaryLight,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  uploadLabel: { fontSize: 14, fontWeight: '600', color: Colors.primary },
  scroll: { marginTop: 4 },
  thumb: { marginRight: 8 },
  thumbImg: {
    width: 80,
    height: 80,
    borderRadius: 10,
    overflow: 'hidden',
  },
  videoThumb: {
    backgroundColor: Colors.textSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
