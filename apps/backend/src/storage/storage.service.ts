import { Injectable } from '@nestjs/common';
import { createClient } from '@supabase/supabase-js';
import { getBackendEnv } from '@eduvanta/config';

const env = getBackendEnv();

@Injectable()
export class StorageService {
  private supabase;

  constructor() {
    this.supabase = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_KEY);
  }

  /**
   * Upload a file to Supabase Storage
   * @param bucket The storage bucket name
   * @param path The path within the bucket
   * @param file The file buffer
   * @param contentType The file content type
   */
  async uploadFile(bucket: string, path: string, file: Buffer, contentType: string) {
    const { data, error } = await this.supabase.storage
      .from(bucket)
      .upload(path, file, {
        contentType,
        upsert: true,
      });

    if (error) {
      throw error;
    }

    // Generate public URL
    const { data: urlData } = this.supabase.storage.from(bucket).getPublicUrl(path);

    return {
      path: data.path,
      publicUrl: urlData.publicUrl,
    };
  }

  /**
   * Delete a file from Supabase Storage
   * @param bucket The storage bucket name
   * @param path The path within the bucket
   */
  async deleteFile(bucket: string, path: string) {
    const { error } = await this.supabase.storage.from(bucket).remove([path]);

    if (error) {
      throw error;
    }

    return { success: true, message: 'File deleted successfully' };
  }

  /**
   * Get a signed URL for a file (time-limited access)
   * @param bucket The storage bucket name
   * @param path The path within the bucket
   * @param expiresIn Expiration time in seconds (default: 60 minutes)
   */
  async getSignedUrl(bucket: string, path: string, expiresIn = 3600) {
    const { data, error } = await this.supabase.storage
      .from(bucket)
      .createSignedUrl(path, expiresIn);

    if (error) {
      throw error;
    }

    return data;
  }

  /**
   * Get a public URL for a file
   * @param bucket The storage bucket name
   * @param path The path within the bucket
   */
  getPublicUrl(bucket: string, path: string) {
    const { data } = this.supabase.storage.from(bucket).getPublicUrl(path);
    return data;
  }
}