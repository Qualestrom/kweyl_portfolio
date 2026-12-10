import { describe, it, expect } from 'vitest';
import { isPdfFile } from '../pdfUtils';

describe('isPdfFile', () => {
  it('detects PDF URLs including query parameters and uppercase extensions', () => {
    expect(isPdfFile('/assets/recovered/resumes/Lamera_Resume.pdf')).toBe(true);
    expect(isPdfFile('https://example.supabase.co/storage/v1/object/public/resumes/CV.PDF?t=123')).toBe(true);
  });

  it('detects PDF File/Blob metadata objects', () => {
    const byMime = new Blob(['%PDF-1.4'], { type: 'application/pdf' });
    const byName = new File(['%PDF'], 'Certificate.pdf', { type: 'application/octet-stream' });
    expect(isPdfFile(byMime)).toBe(true);
    expect(isPdfFile(byName)).toBe(true);
  });

  it('returns false for image URLs and null/empty inputs', () => {
    expect(isPdfFile('/assets/recovered/projects/image.webp')).toBe(false);
    expect(isPdfFile('https://kweyl-portfolio.me/og-image.jpg')).toBe(false);
    expect(isPdfFile(null)).toBe(false);
    expect(isPdfFile('')).toBe(false);
  });
});
