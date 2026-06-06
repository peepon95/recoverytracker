import { Platform } from 'react-native';
import * as FileSystem from 'expo-file-system';
import { supabase } from './supabase';

const BUCKET = 'recovery-media';

export async function uploadMedia(
  localUri: string,
  userId: string,
  mediaType: 'photo' | 'video'
): Promise<string> {
  const ext = mediaType === 'photo' ? 'jpg' : 'mp4';
  const fileName = `${userId}/${Date.now()}.${ext}`;
  const contentType = mediaType === 'photo' ? 'image/jpeg' : 'video/mp4';

  let uploadData: Uint8Array | Blob;

  if (Platform.OS === 'web') {
    const response = await fetch(localUri);
    uploadData = await response.blob();
  } else {
    const base64 = await FileSystem.readAsStringAsync(localUri, {
      encoding: FileSystem.EncodingType.Base64,
    });
    uploadData = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
  }

  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(fileName, uploadData, { contentType, upsert: false });

  if (error) throw error;

  return fileName;
}

export function getMediaUrl(storagePath: string): string {
  const { data } = supabase.storage.from(BUCKET).getPublicUrl(storagePath);
  return data.publicUrl;
}

export async function deleteMedia(storagePath: string): Promise<void> {
  const { error } = await supabase.storage.from(BUCKET).remove([storagePath]);
  if (error) throw error;
}
