import { supabase } from '../../lib/supabase';
import * as FileSystem from 'expo-file-system/legacy';
import { decode } from 'base64-arraybuffer';

export interface UploadResponse {
  path: string | null;
  error: string | null;
}

/**
 * Service to handle file uploads to Supabase Storage.
 */
export const uploadAadhaarFile = async (
  fileUri: string,
  fileName: string,
  userId: string
): Promise<UploadResponse> => {
  try {
    // 1. Validate file extension
    const fileExt = fileName.split('.').pop()?.toLowerCase();
    const allowedExts = ['jpg', 'jpeg', 'png', 'pdf'];
    
    if (!fileExt || !allowedExts.includes(fileExt)) {
      return { path: null, error: 'Invalid file type. Only JPG, PNG, and PDF are allowed.' };
    }

    // 2. Read file as base64
    const base64 = await FileSystem.readAsStringAsync(fileUri, {
      encoding: 'base64',
    });

    // 3. Generate secure file name
    const timestamp = new Date().getTime();
    const secureFileName = `aadhaar_${userId}_${timestamp}.${fileExt}`;
    const filePath = `aadhaar-uploads/${secureFileName}`;

    // 4. Upload to Supabase Storage
    const { data, error } = await supabase.storage
      .from('kyc-documents')
      .upload(filePath, decode(base64), {
        contentType: fileExt === 'pdf' ? 'application/pdf' : `image/${fileExt}`,
        upsert: true,
      });

    if (error) {
      console.error('Supabase upload error:', error.message);
      return { path: null, error: error.message };
    }

    return { path: data.path, error: null };
  } catch (err: any) {
    console.error('File upload failed:', err);
    return { path: null, error: err.message || 'An unexpected error occurred.' };
  }
};
