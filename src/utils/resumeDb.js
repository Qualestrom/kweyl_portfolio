import { supabase, isSupabaseConfigured, uploadToSupabaseStorage, deleteFromSupabaseStorage } from '../supabase';
import { renderPdfFirstPageToImage, isPdfFile } from './pdfUtils';
import { compressImageFile, resolveAssetUrl } from './imageUtils';

/**
 * Format bytes to readable size (e.g. "245 KB")
 */
export function formatFileSize(bytes) {
  if (!bytes || bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

/**
 * Convert File to Data URL (base64)
 */
export function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/**
 * Fetch the active resume from Supabase, localStorage cache, or local fallback
 */
export async function getActiveResume() {
  // 1. Try Supabase config table first
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('config')
        .select('data')
        .eq('id', 'resume')
        .single();

      if (!error && data?.data) {
        const resumeData = {
          ...data.data,
          fileUrl: resolveAssetUrl(data.data.fileUrl)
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
      const parsed = JSON.parse(cached);
      return {
        ...parsed,
        fileUrl: resolveAssetUrl(parsed.fileUrl)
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
    uploadedAt: new Date().toISOString()
  };
}

/**
 * Subscribe to real-time changes of the active resume via Supabase Realtime
 */
export function subscribeToActiveResume(onUpdate) {
  let isActive = true;

  getActiveResume()
    .then((data) => {
      if (isActive && data) {
        onUpdate(data);
      }
    })
    .catch((err) => {
      console.warn('Initial active resume fetch notice:', err);
    });

  let channel = null;
  if (isSupabaseConfigured && supabase) {
    channel = supabase
      .channel('config-resume-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'config', filter: 'id=eq.resume' },
        (payload) => {
          const nextData = payload.new?.data;
          if (!isActive || !nextData) return;
          const resumeData = {
            ...nextData,
            fileUrl: resolveAssetUrl(nextData.fileUrl)
          };
          try { localStorage.setItem('portfolio_active_resume', JSON.stringify(resumeData)); } catch (_) {}
          onUpdate(resumeData);
        }
      )
      .subscribe();
  }

  return () => {
    isActive = false;
    if (channel && supabase) {
      supabase.removeChannel(channel);
    }
  };
}

/**
 * Process and generate preview for an uploaded file
 */
export async function processResumeFile(file) {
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
    file
  };
}

/**
 * Save new resume to Supabase Storage and config table (removing old file if present)
 */
export async function saveResumeToDatabase(fileObj, oldResume = null, onProgress = () => {}) {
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

  const resumePayload = {
    name,
    size,
    fileType,
    fileUrl: publicUrl,
    storagePath: filePath,
    previewUrl: previewUrl || '',
    uploadedAt: new Date().toISOString()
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
      const parsed = JSON.parse(localCfg);
      parsed.heroCvUrl = publicUrl;
      parsed.heroCvName = name;
      parsed.heroCvData = resumePayload;
      parsed.heroCvUpdatedAt = resumePayload.uploadedAt;
      localStorage.setItem('portfolio_config', JSON.stringify(parsed));
    }
  } catch (_) {}

  return resumePayload;
}
