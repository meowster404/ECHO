import { describe, it, expect } from 'vitest';
import { ArchiveWriter } from './archive-writer.js';
import { ArchiveReader } from './archive-reader.js';

const MOCK_METADATA = {
  sessionId: '123e4567-e89b-12d3-a456-426614174000',
  startedAt: '2025-01-01T00:00:00.000Z',
  stoppedAt: '2025-01-01T00:00:45.000Z',
  durationMs: 45000,
  url: 'https://example.com',
  title: 'Example Page',
  environment: {
    browser: 'Chrome',
    browserVersion: '131.0',
    os: 'Windows',
    platform: 'Win32',
    language: 'en-US',
    timezone: 'UTC',
    viewport: { width: 1280, height: 720 },
    screen: { width: 1920, height: 1080, pixelRatio: 1 },
    url: 'https://example.com',
    title: 'Example Page',
  },
};

describe('ArchiveWriter + ArchiveReader roundtrip', () => {
  it('creates a valid .echo archive and reads it back', async () => {
    const writer = new ArchiveWriter();
    const blob = await writer.write({
      metadata: MOCK_METADATA,
      rrwebEvents: [{ sessionId: MOCK_METADATA.sessionId, sequenceNumber: 0, event: { type: 4, data: {} } }],
      consoleEvents: [],
      networkEvents: [],
      screenshots: [],
      options: {
        dom: true,
        console: true,
        network: true,
        screenshots: false,
        inputsMasked: true,
        privateElementsBlocked: true,
        sensitiveHeadersRedacted: true,
      },
    });

    expect(blob.size).toBeGreaterThan(0);

    const reader = new ArchiveReader();
    const contents = await reader.read(await blob.arrayBuffer());

    expect(contents.manifest.format).toBe('echo');
    expect(contents.manifest.formatVersion).toBe('1.0.0');
    expect(contents.manifest.sessionId).toBe(MOCK_METADATA.sessionId);
    expect(contents.manifest.counts.rrwebEvents).toBe(1);
    expect(contents.rrwebEvents).toHaveLength(1);
  });
});
