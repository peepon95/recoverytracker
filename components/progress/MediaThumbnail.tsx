import React from 'react';
import { View, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/colors';
import { MediaUpload } from '@/types';
import { getMediaUrl } from '@/lib/storage';

interface MediaThumbnailProps {
  item: MediaUpload;
  onPress?: () => void;
}

export function MediaThumbnail({ item, onPress }: MediaThumbnailProps) {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.85} style={styles.container}>
      {item.media_type === 'photo' ? (
        <Image
          source={{ uri: getMediaUrl(item.storage_path) }}
          style={styles.image}
          resizeMode="cover"
        />
      ) : (
        <View style={[styles.image, styles.videoPlaceholder]}>
          <Ionicons name="play-circle" size={32} color="#fff" />
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { marginRight: 8 },
  image: {
    width: 72,
    height: 72,
    borderRadius: 10,
    overflow: 'hidden',
  },
  videoPlaceholder: {
    backgroundColor: Colors.textSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
