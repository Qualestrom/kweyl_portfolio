import { createClient, type SupabaseClient } from '@supabase/supabase-js';

// Environment variables or localStorage override
const supabaseUrl: string =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_SUPABASE_URL) ||
  (typeof window !== 'undefined' && localStorage.getItem('VITE_SUPABASE_URL')) ||
  '';

const supabaseAnonKey: string =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_SUPABASE_ANON_KEY) ||
  (typeof window !== 'undefined' && localStorage.getItem('VITE_SUPABASE_ANON_KEY')) ||
  '';

export const isSupabaseConfigured: boolean = Boolean(
  supabaseUrl &&
  supabaseAnonKey &&
  supabaseUrl.startsWith('http') &&
  !supabaseUrl.includes('placeholder')
);

// Fallback dummy client if credentials are not yet set, to prevent runtime crashes
export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    })
  : null;

export const STORAGE_BUCKET = 'portfolio-assets';

export interface SupabaseUploadResult {
  filePath: string;
  publicUrl: string;
}

/**
 * Upload a file or blob to Supabase Storage and return public URL
 */
export async function uploadToSupabaseStorage(
  folder: string,
  file: File | Blob,
  customName: string | null = null
): Promise<SupabaseUploadResult> {
  if (!supabase) throw new Error('Supabase is not configured');

  const rawName = file instanceof File ? file.name : '';
  const fileExt = rawName ? rawName.split('.').pop() || 'png' : 'png';
  const fileName = customName || `${Date.now()}-${Math.random().toString(36).substring(2, 9)}.${fileExt}`;
  const filePath = `${folder}/${fileName}`;

  const { data, error } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(filePath, file, {
      upsert: true,
      cacheControl: '3600',
      contentType: file.type || undefined,
    });

  if (error) {
    throw error;
  }

  const { data: { publicUrl } } = supabase.storage
    .from(STORAGE_BUCKET)
    .getPublicUrl(filePath);

  return {
    filePath: data.path,
    publicUrl,
  };
}

/**
 * Delete a file from Supabase Storage
 */
export async function deleteFromSupabaseStorage(filePath: string): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.storage
    .from(STORAGE_BUCKET)
    .remove([filePath]);
  if (error) console.warn('Supabase storage delete error:', error.message);
}
