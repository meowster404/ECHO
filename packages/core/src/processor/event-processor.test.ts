import { describe, it, expect, beforeEach } from 'vitest';
import { EventProcessor } from './event-processor.js';

const SESSION_ID = '123e4567-e89b-12d3-a456-426614174000';
const START_MS = 1000000;

let processor: EventProcessor;

beforeEach(() => {
  processor = new EventProcessor({ sessionId: SESSION_ID, sessionStartMs: START_MS });
});

describe('EventProcessor.processConsole', () => {
  it('assigns correct relative timestamp', () => {
    const event = processor.processConsole({
      level: 'error',
      message: 'Something broke',
      absoluteMs: START_MS + 5000,
    });
    expect(event.timestamp).toBe(5000);
    expect(event.absoluteTimestamp).toBe(START_MS + 5000);
  });

  it('assigns monotonically increasing sequence numbers', () => {
    const a = processor.processConsole({ level: 'error', message: 'a', absoluteMs: START_MS });
    const b = processor.processConsole({ level: 'warn', message: 'b', absoluteMs: START_MS + 1 });
    expect(b.sequenceNumber).toBe(a.sequenceNumber + 1);
  });

  it('assigns correct session ID', () => {
    const event = processor.processConsole({ level: 'warn', message: 'test', absoluteMs: START_MS });
    expect(event.sessionId).toBe(SESSION_ID);
  });

  it('sanitizes bearer tokens in messages', () => {
    const event = processor.processConsole({
      level: 'log',
      message: 'Token: Bearer secrettoken123',
      absoluteMs: START_MS,
    });
    expect(event.message).not.toContain('secrettoken123');
  });
});

describe('EventProcessor.processNetwork', () => {
  it('redacts sensitive query params from URL', () => {
    const event = processor.processNetwork({
      requestId: 'req-1',
      phase: 'request',
      method: 'GET',
      url: 'https://api.example.com/data?token=abc&page=2',
      resourceType: 'fetch',
      failed: false,
      absoluteMs: START_MS,
    });
    expect(event?.url).not.toContain('abc');
    expect(event?.url).toContain('page=2');
  });

  it('returns null for ignored domain', () => {
    const p = new EventProcessor({
      sessionId: SESSION_ID,
      sessionStartMs: START_MS,
      ignoredDomains: ['analytics.internal'],
    });
    const event = p.processNetwork({
      requestId: 'req-2',
      phase: 'request',
      method: 'POST',
      url: 'https://analytics.internal/track',
      resourceType: 'fetch',
      failed: false,
      absoluteMs: START_MS,
    });
    expect(event).toBeNull();
  });
});
