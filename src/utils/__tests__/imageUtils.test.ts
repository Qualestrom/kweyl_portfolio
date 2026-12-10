import { describe, it, expect } from 'vitest';
import { ensureAbsoluteUrl, getLinkIconType, resolveAssetUrl } from '../imageUtils';

describe('ensureAbsoluteUrl', () => {
  it('returns # for empty or whitespace strings', () => {
    expect(ensureAbsoluteUrl('')).toBe('#');
    expect(ensureAbsoluteUrl('   ')).toBe('#');
  });

  it('preserves mailto:, tel:, http://, and https:// protocols', () => {
    expect(ensureAbsoluteUrl('mailto:chris@example.com')).toBe('mailto:chris@example.com');
    expect(ensureAbsoluteUrl('tel:+639000000000')).toBe('tel:+639000000000');
    expect(ensureAbsoluteUrl('https://kweyl-portfolio.me')).toBe('https://kweyl-portfolio.me');
    expect(ensureAbsoluteUrl('http://localhost:5173')).toBe('http://localhost:5173');
  });

  it('prepends https:// to bare domains and trims whitespace', () => {
    expect(ensureAbsoluteUrl('  github.com/Qualestrom  ')).toBe('https://github.com/Qualestrom');
  });
});

describe('getLinkIconType', () => {
  it('classifies known platforms and contact protocols accurately', () => {
    expect(getLinkIconType('https://github.com/Qualestrom')).toBe('github');
    expect(getLinkIconType('https://www.linkedin.com/in/christopher-lamera')).toBe('linkedin');
    expect(getLinkIconType('mailto:chrislamera0408@gmail.com')).toBe('mail');
    expect(getLinkIconType('https://x.com/handle')).toBe('twitter');
    expect(getLinkIconType('https://twitter.com/handle')).toBe('twitter');
    expect(getLinkIconType('https://figma.com/file/abc')).toBe('figma');
    expect(getLinkIconType('tel:+639123456789')).toBe('phone');
  });

  it('falls back to globe for unknown or empty URLs', () => {
    expect(getLinkIconType('https://kweyl-portfolio.me')).toBe('globe');
    expect(getLinkIconType('')).toBe('globe');
  });
});

describe('resolveAssetUrl', () => {
  it('leaves local and Supabase URLs unchanged', () => {
    const localUrl = '/assets/recovered/projects/image.webp';
    const supaUrl = 'https://example.supabase.co/storage/v1/object/public/portfolio-assets/photo.webp';
    expect(resolveAssetUrl(localUrl)).toBe(localUrl);
    expect(resolveAssetUrl(supaUrl)).toBe(supaUrl);
  });

  it('maps legacy Firebase Storage URLs to recovered local assets', () => {
    const legacyProj = 'https://firebasestorage.googleapis.com/v0/b/app/o/projects%2FScreenshot%202026-09-06%20112431.png?alt=media';
    const legacyCert = 'https://firebasestorage.googleapis.com/v0/b/app/o/certs%2FCCNA%20Switching.pdf?alt=media';
    const legacyResume = 'https://firebasestorage.googleapis.com/v0/b/app/o/resumes%2FLamera_Resume.pdf?alt=media';

    expect(resolveAssetUrl(legacyProj)).toBe('/assets/recovered/projects/Screenshot 2026-09-06 112431.webp');
    expect(resolveAssetUrl(legacyCert)).toBe('/assets/recovered/certificates/CCNA Switching Routing Wireless Essentials.pdf');
    expect(resolveAssetUrl(legacyResume)).toBe('/assets/recovered/resumes/Lamera_Resume.pdf');
  });

  it('remaps legacy local recovered project PNG paths to WebP counterparts', () => {
    expect(resolveAssetUrl('/assets/recovered/projects/Screenshot 2026-09-06 112431.png')).toBe(
      '/assets/recovered/projects/Screenshot 2026-09-06 112431.webp'
    );
    expect(resolveAssetUrl('/assets/recovered/projects/image (1).png')).toBe(
      '/assets/recovered/projects/image (1).webp'
    );
    expect(resolveAssetUrl('https://kweyl-portfolio.me/assets/recovered/projects/image.png?v=1')).toBe(
      'https://kweyl-portfolio.me/assets/recovered/projects/image.webp?v=1'
    );
  });
});
