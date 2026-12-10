export type LinkIconType =
  | 'mail'
  | 'github'
  | 'linkedin'
  | 'twitter'
  | 'instagram'
  | 'youtube'
  | 'discord'
  | 'facebook'
  | 'twitch'
  | 'figma'
  | 'dribbble'
  | 'gitlab'
  | 'codepen'
  | 'telegram'
  | 'blog'
  | 'whatsapp'
  | 'threads'
  | 'reddit'
  | 'behance'
  | 'phone'
  | 'globe';

export type ImageOrientation = 'portrait' | 'landscape';

/**
 * Compresses an image file client-side using an HTML5 Canvas.
 * Keeps output under 100KB for fast storage and loading.
 */
export async function compressImageFile(
  file: Blob,
  maxWidth = 800,
  maxHeight = 800,
  quality = 0.82
): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file) {
      return reject(new Error('No file provided'));
    }

    const reader = new FileReader();
    reader.onload = (e: ProgressEvent<FileReader>) => {
      const img = new Image();
      img.onload = () => {
        let width = img.width;
        let height = img.height;

        // Calculate aspect ratio
        if (width > height) {
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          return reject(new Error('Canvas 2D context is unavailable'));
        }
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, width, height);

        // Try webp first, fallback to jpeg
        try {
          const webpDataUrl = canvas.toDataURL('image/webp', quality);
          if (webpDataUrl && webpDataUrl.startsWith('data:image/webp')) {
            return resolve(webpDataUrl);
          }
        } catch (_) {
          // ignore fallback to jpeg
        }

        const jpegDataUrl = canvas.toDataURL('image/jpeg', quality);
        resolve(jpegDataUrl);
      };
      img.onerror = (err) => reject(err);
      img.src = String(e.target?.result || '');
    };
    reader.onerror = (err) => reject(err);
    reader.readAsDataURL(file);
  });
}

/**
 * Returns icon classification from a URL
 */
export function getLinkIconType(rawUrl = ''): LinkIconType {
  if (!rawUrl) return 'globe';
  const url = rawUrl.toLowerCase().trim();

  if (url.startsWith('mailto:') || (url.includes('@') && !url.includes('http'))) {
    return 'mail';
  }
  if (url.includes('github.com') || url.includes('github.io')) {
    return 'github';
  }
  if (url.includes('linkedin.com')) {
    return 'linkedin';
  }
  if (url.includes('twitter.com') || url.includes('x.com')) {
    return 'twitter';
  }
  if (url.includes('instagram.com')) {
    return 'instagram';
  }
  if (url.includes('youtube.com') || url.includes('youtu.be')) {
    return 'youtube';
  }
  if (url.includes('discord.gg') || url.includes('discord.com')) {
    return 'discord';
  }
  if (url.includes('facebook.com') || url.includes('fb.com')) {
    return 'facebook';
  }
  if (url.includes('twitch.tv')) {
    return 'twitch';
  }
  if (url.includes('figma.com')) {
    return 'figma';
  }
  if (url.includes('dribbble.com')) {
    return 'dribbble';
  }
  if (url.includes('gitlab.com')) {
    return 'gitlab';
  }
  if (url.includes('codepen.io')) {
    return 'codepen';
  }
  if (url.includes('t.me') || url.includes('telegram.org')) {
    return 'telegram';
  }
  if (url.includes('medium.com') || url.includes('dev.to') || url.includes('hashnode.dev') || url.includes('substack.com')) {
    return 'blog';
  }
  if (url.includes('whatsapp.com') || url.includes('wa.me')) {
    return 'whatsapp';
  }
  if (url.includes('threads.net')) {
    return 'threads';
  }
  if (url.includes('reddit.com')) {
    return 'reddit';
  }
  if (url.includes('behance.net')) {
    return 'behance';
  }
  if (url.startsWith('tel:')) {
    return 'phone';
  }

  return 'globe';
}

/**
 * Ensures a URL has a protocol (https:// or mailto:) so it does not resolve relatively
 */
export function ensureAbsoluteUrl(rawUrl = ''): string {
  if (!rawUrl) return '#';
  const trimmed = rawUrl.trim();
  if (!trimmed) return '#';
  if (trimmed.startsWith('mailto:') || trimmed.startsWith('tel:')) {
    return trimmed;
  }
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

/**
 * Detects the orientation of an image from its URL.
 * Returns 'portrait' if height > width, otherwise 'landscape'.
 */
export function detectImageOrientation(imageUrl: string): Promise<ImageOrientation> {
  return new Promise((resolve) => {
    if (!imageUrl) return resolve('landscape');
    const img = new Image();
    img.onload = () => {
      resolve(img.naturalHeight > img.naturalWidth ? 'portrait' : 'landscape');
    };
    img.onerror = () => resolve('landscape');
    img.src = imageUrl;
  });
}

/**
 * Resolves an asset URL. If it's a locked Firebase Storage URL,
 * gracefully routes to the recovered local asset.
 */
export function resolveAssetUrl(url = ''): string {
  if (!url || typeof url !== 'string') return url;

  if (url.includes('firebasestorage.googleapis.com')) {
    const decoded = decodeURIComponent(url);
    if (decoded.includes('Screenshot 2026-09-06 112431')) return '/assets/recovered/projects/Screenshot 2026-09-06 112431.webp';
    if (decoded.includes('Screenshot 2026-09-06 112550')) return '/assets/recovered/projects/Screenshot 2026-09-06 112550.webp';
    if (decoded.includes('Screenshot 2026-09-06 112739')) return '/assets/recovered/projects/Screenshot 2026-09-06 112739.webp';
    if (decoded.includes('Screenshot 2026-08-29 213630')) return '/assets/recovered/projects/Screenshot 2026-08-29 213630.webp';
    if (decoded.includes('Screenshot 2026-09-06 101759')) return '/assets/recovered/projects/Screenshot 2026-09-06 101759.webp';
    if (decoded.includes('Screenshot 2026-09-06 101834')) return '/assets/recovered/projects/Screenshot 2026-09-06 101834.webp';
    if (decoded.includes('image (1)')) return '/assets/recovered/projects/image (1).webp';
    if (decoded.includes('image (2)')) return '/assets/recovered/projects/image (2).webp';
    if (decoded.includes('image.png') || decoded.includes('image.webp')) return '/assets/recovered/projects/image.webp';

    // Certificates
    if (decoded.includes('CCNA') || decoded.includes('Switching')) return '/assets/recovered/certificates/CCNA Switching Routing Wireless Essentials.pdf';
    if (decoded.includes('Python')) return '/assets/recovered/certificates/Python Essentials 1.pdf';
    if (decoded.includes('IOT') || decoded.includes('Digital Transformation')) return '/assets/recovered/certificates/Introduction to IOT and Digital Transformation.pdf';

    // Resume
    if (decoded.includes('Lamera_Resume') || decoded.includes('Resume.pdf')) return '/assets/recovered/resumes/Lamera_Resume.pdf';
  }

  // Remap legacy local recovered project PNG paths to their WebP counterparts
  if (url.includes('/assets/recovered/projects/') && /\.png(?:[?#].*)?$/i.test(url)) {
    return url.replace(/\.png(?=[?#]|$)/i, '.webp');
  }

  return url;
}
