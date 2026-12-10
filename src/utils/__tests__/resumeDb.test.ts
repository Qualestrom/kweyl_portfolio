import { describe, it, expect, vi } from 'vitest';

const { channelMock, onMock, subscribeMock, removeChannelMock, maybeSingleMock } = vi.hoisted(() => {
  const subscribe = vi.fn(() => ({ id: 'mock-channel' }));
  const on = vi.fn().mockImplementation(function (this: unknown) {
    return { on, subscribe };
  });
  const channel = vi.fn(() => ({ on, subscribe }));
  const removeChannel = vi.fn();
  const maybeSingle = vi.fn(async () => ({ data: null, error: null }));
  return {
    channelMock: channel,
    onMock: on,
    subscribeMock: subscribe,
    removeChannelMock: removeChannel,
    maybeSingleMock: maybeSingle,
  };
});

vi.mock('../../supabase', () => ({
  isSupabaseConfigured: true,
  STORAGE_BUCKET: 'portfolio-assets',
  supabase: {
    from: () => ({
      select: () => ({
        eq: () => ({
          maybeSingle: maybeSingleMock,
        }),
      }),
    }),
    channel: channelMock,
    removeChannel: removeChannelMock,
  },
  uploadToSupabaseStorage: vi.fn(),
  deleteFromSupabaseStorage: vi.fn(),
}));

import { formatFileSize, subscribeToActiveResume } from '../resumeDb';

describe('formatFileSize', () => {
  it('formats byte values cleanly across B, KB, and MB units', () => {
    expect(formatFileSize(0)).toBe('0 B');
    expect(formatFileSize(512)).toBe('512 B');
    expect(formatFileSize(1024)).toBe('1 KB');
    expect(formatFileSize(1536)).toBe('1.5 KB');
    expect(formatFileSize(1048576)).toBe('1 MB');
  });
});

describe('subscribeToActiveResume', () => {
  it('shares a single Realtime channel across simultaneous subscribers and cleans up on final unsubscribe', async () => {
    const received1: string[] = [];
    const received2: string[] = [];

    const unsub1 = subscribeToActiveResume((data) => received1.push(data.fileUrl));
    const unsub2 = subscribeToActiveResume((data) => received2.push(data.fileUrl));

    await vi.waitFor(() => {
      expect(received1.length).toBe(1);
      expect(received2.length).toBe(1);
    });

    expect(channelMock).toHaveBeenCalledTimes(1);
    expect(onMock).toHaveBeenCalledTimes(1);
    expect(subscribeMock).toHaveBeenCalledTimes(1);
    expect(received1[0]).toBe('/assets/recovered/resumes/Lamera_Resume.pdf');
    expect(received2[0]).toBe('/assets/recovered/resumes/Lamera_Resume.pdf');

    unsub1();
    expect(removeChannelMock).not.toHaveBeenCalled();

    unsub2();
    expect(removeChannelMock).toHaveBeenCalledTimes(1);
  });
});
