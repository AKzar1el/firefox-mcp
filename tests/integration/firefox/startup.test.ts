import { describe, expect, it, vi } from 'vitest';
import { DownloadEvents, NetworkEvents } from '@/firefox/events/index.js';
import type { FirefoxClient } from '@/firefox/index.js';
import { closeFirefox, createTestFirefox } from '../../helpers/firefox.js';

describe('Firefox startup', () => {
  it.each([
    ['network', NetworkEvents.prototype],
    ['download', DownloadEvents.prototype],
  ] as const)(
    'rejects startup if the %s event subscription times out',
    async (_name, events) => {
      const error = new Error('BiDi command timeout: session.subscribe');
      const subscribe = vi.spyOn(events, 'subscribe').mockRejectedValueOnce(error);
      let firefox: FirefoxClient | undefined;
      try {
        await expect(
          createTestFirefox().then((client) => {
            firefox = client;
            return client;
          })
        ).rejects.toBe(error);
      } finally {
        subscribe.mockRestore();
        await closeFirefox(firefox);
      }
    },
    120000
  );
});
