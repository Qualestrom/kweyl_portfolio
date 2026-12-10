import { describe, it, expect } from 'vitest';
import { formatFileSize } from '../resumeDb';

describe('formatFileSize', () => {
  it('formats byte values cleanly across B, KB, and MB units', () => {
    expect(formatFileSize(0)).toBe('0 B');
    expect(formatFileSize(512)).toBe('512 B');
    expect(formatFileSize(1024)).toBe('1 KB');
    expect(formatFileSize(1536)).toBe('1.5 KB');
    expect(formatFileSize(1048576)).toBe('1 MB');
  });
});
