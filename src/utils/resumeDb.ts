import { supabase, isSupabaseConfigured, uploadToSupabaseStorage, deleteFromSupabaseStorage } from '../supabase';
import { renderPdfFirstPageToImage, isPdfFile } from './pdfUtils';
import { compressImageFile, resolveAssetUrl } from './imageUtils';

export interface ResumeRecord {
  name: string;
  size: string;
  fileType: string;
  fileUrl: string;
  storagePath?: string;
  previewUrl?: string;
  uploadedAt: string;
}

export interface ProcessedResumeFile {
  name: string;
  size: string;
  rawSize: number;
  fileType: string;
  previewUrl: string;
  file: File;
}

/**
 * Format bytes to readable size (e.g. "245 KB")
 */
export function formatFileSize(bytes: number): string {
  if (!bytes || bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

/**
 * Convert File to Data URL (base64)
 */
export function fileToDataUrl(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/**
 * Fetch the active resume from Supabase, localStorage cache, or local fallback
 */
export async function getActiveResume(): Promise<ResumeRecord> {
  // 1. Try Supabase config table first
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('config')
        .select('data')
        .eq('id', 'resume')
        .maybeSingle();

      const record = (data as { data?: ResumeRecord } | null)?.data;
      if (!error && record) {
        const resumeData: ResumeRecord = {
          ...record,
          fileUrl: resolveAssetUrl(record.fileUrl),
        };
        try { localStorage.setItem('portfolio_active_resume', JSON.stringify(resumeData)); } catch (_) {}
        return resumeData;
      }
    } catch (supErr) {
      console.warn('Notice checking Supabase config/resume:', supErr);
    }
  }

  // 2. Local storage fallback
  try {
    const cached = localStorage.getItem('portfolio_active_resume');
    if (cached) {
      const parsed = JSON.parse(cached) as ResumeRecord;
      return {
        ...parsed,
        fileUrl: resolveAssetUrl(parsed.fileUrl),
      };
    }
  } catch (_) {}

  // 3. Default local recovered resume
  return {
    name: 'Lamera_Resume.pdf',
    size: '70.6 KB',
    fileType: 'application/pdf',
    fileUrl: '/assets/recovered/resumes/Lamera_Resume.pdf',
    previewUrl: '',
    uploadedAt: new Date().toISOString(),
  };
}

type ResumeListener = (data: ResumeRecord) => void;

const resumeSubscribers = new Set<ResumeListener>();
let sharedResumeChannel: ReturnType<NonNullable<typeof supabase>['channel']> | null = null;
let cachedResumePromise: Promise<ResumeRecord> | null = null;

/**
 * Subscribe to real-time changes of the active resume via a shared Supabase Realtime channel
 */
export function subscribeToActiveResume(onUpdate: ResumeListener): () => void {
  resumeSubscribers.add(onUpdate);

  if (!cachedResumePromise) {
    cachedResumePromise = getActiveResume().finally(() => {
      cachedResumePromise = null;
    });
  }

  cachedResumePromise
    .then((data) => {
      if (resumeSubscribers.has(onUpdate) && data) {
        onUpdate(data);
      }
    })
    .catch((err) => {
      console.warn('Initial active resume fetch notice:', err);
    });

  if (isSupabaseConfigured && supabase && !sharedResumeChannel) {
    try {
      sharedResumeChannel = supabase
        .channel(`config-resume-changes-${Date.now()}`)
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'config', filter: 'id=eq.resume' },
          (payload) => {
            const nextData = (payload.new as { data?: ResumeRecord } | undefined)?.data;
            if (!nextData) return;
            const resumeData: ResumeRecord = {
              ...nextData,
              fileUrl: resolveAssetUrl(nextData.fileUrl),
            };
            try { localStorage.setItem('portfolio_active_resume', JSON.stringify(resumeData)); } catch (_) {}
            resumeSubscribers.forEach((listener) => {
              listener(resumeData);
            });
          }
        )
        .subscribe();
    } catch (err) {
      console.warn('Realtime resume subscription notice:', err);
    }
  }

  return () => {
    resumeSubscribers.delete(onUpdate);
    if (resumeSubscribers.size === 0 && sharedResumeChannel && supabase) {
      supabase.removeChannel(sharedResumeChannel);
      sharedResumeChannel = null;
    }
  };
}

/**
 * Process and generate preview for an uploaded file
 */
export async function processResumeFile(file: File): Promise<ProcessedResumeFile> {
  const isPdf = isPdfFile(file);
  let previewUrl = '';

  if (isPdf) {
    try {
      const rendered = await renderPdfFirstPageToImage(file, 2.0);
      previewUrl = rendered.dataUrl;
    } catch (err) {
      console.warn('Could not generate PDF preview image:', err);
    }
  } else if (file.type.startsWith('image/')) {
    try {
      previewUrl = await compressImageFile(file, 1000, 1400, 0.88);
    } catch (err) {
      console.warn('Could not compress image preview:', err);
    }
  }

  return {
    name: file.name,
    size: formatFileSize(file.size),
    rawSize: file.size,
    fileType: file.type || (isPdf ? 'application/pdf' : 'application/octet-stream'),
    previewUrl,
    file,
  };
}

/**
 * Save new resume to Supabase Storage and config table (removing old file if present)
 */
export async function saveResumeToDatabase(
  fileObj: ProcessedResumeFile,
  oldResume: ResumeRecord | null = null,
  onProgress: (status: string) => void = () => {}
): Promise<ResumeRecord> {
  const { file, name, size, fileType, previewUrl } = fileObj;

  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase storage is not configured.');
  }

  onProgress('Uploading document to Supabase...');
  const { publicUrl, filePath } = await uploadToSupabaseStorage('resumes', file);

  if (oldResume?.storagePath && oldResume.storagePath !== filePath) {
    onProgress('Cleaning up previous document...');
    try {
      await deleteFromSupabaseStorage(oldResume.storagePath);
    } catch (delErr) {
      console.warn('Notice: Previous storage file removal skipped:', delErr);
    }
  }

  const resumePayload: ResumeRecord = {
    name,
    size,
    fileType,
    fileUrl: publicUrl,
    storagePath: filePath,
    previewUrl: previewUrl || '',
    uploadedAt: new Date().toISOString(),
  };

  onProgress('Saving to Supabase database...');
  try {
    await supabase.from('config').upsert({ id: 'resume', data: resumePayload });
  } catch (dbErr) {
    console.warn('Supabase config/resume save notice:', dbErr);
  }

  try {
    localStorage.setItem('portfolio_active_resume', JSON.stringify(resumePayload));
    const localCfg = localStorage.getItem('portfolio_config');
    if (localCfg) {
      const parsed = JSON.parse(localCfg) as Record<string, unknown>;
      parsed.heroCvUrl = publicUrl;
      parsed.heroCvName = name;
      parsed.heroCvData = resumePayload;
      parsed.heroCvUpdatedAt = resumePayload.uploadedAt;
      localStorage.setItem('portfolio_config', JSON.stringify(parsed));
    }
  } catch (_) {}

  return resumePayload;
}
