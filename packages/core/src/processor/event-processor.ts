import type {
  EchoEvent,
  ConsoleEvent,
  NetworkEvent,
  RrwebEventEnvelope,
} from '@echo/types';
import { PrivacyFilter } from '../privacy/privacy-filter.js';

interface ProcessorOptions {
  sessionId: string;
  sessionStartMs: number;
  ignoredDomains?: string[];
}

/**
 * EventProcessor normalizes raw captured data into validated EchoEvents
 * and RrwebEventEnvelopes ready for storage.
 *
 * Responsibilities:
 *  - Assign session-relative timestamps (ms since recording start)
 *  - Assign monotonically increasing sequence numbers
 *  - Apply privacy redaction
 *  - Strip anything that shouldn't leave this layer
 */
export class EventProcessor {
  private sequenceCounter = 0;
  private readonly privacy = new PrivacyFilter();

  constructor(private readonly options: ProcessorOptions) {}

  private nextSeq(): number {
    return this.sequenceCounter++;
  }

  private relativeTimestamp(absoluteMs: number): number {
    return Math.max(0, absoluteMs - this.options.sessionStartMs);
  }

  private baseFields(absoluteMs: number): {
    id: string;
    sessionId: string;
    timestamp: number;
    absoluteTimestamp: number;
    sequenceNumber: number;
  } {
    return {
      id: crypto.randomUUID(),
      sessionId: this.options.sessionId,
      timestamp: this.relativeTimestamp(absoluteMs),
      absoluteTimestamp: absoluteMs,
      sequenceNumber: this.nextSeq(),
    };
  }

  processConsole(raw: {
    level: 'error' | 'warn' | 'info' | 'log';
    message: string;
    stack?: string;
    absoluteMs: number;
  }): ConsoleEvent {
    return {
      ...this.baseFields(raw.absoluteMs),
      type: 'console',
      level: raw.level,
      message: this.privacy.sanitizeConsoleMessage(raw.message),
      stack: raw.stack,
    };
  }

  processNetwork(raw: {
    requestId: string;
    phase: 'request' | 'response' | 'error';
    method: string;
    url: string;
    status?: number;
    statusText?: string;
    durationMs?: number;
    requestSize?: number;
    responseSize?: number;
    resourceType: 'fetch' | 'xhr' | 'other';
    failed: boolean;
    failureReason?: string;
    absoluteMs: number;
  }): NetworkEvent | null {
    const event: NetworkEvent = {
      ...this.baseFields(raw.absoluteMs),
      type: 'network',
      requestId: raw.requestId,
      phase: raw.phase,
      method: raw.method.toUpperCase(),
      url: raw.url,
      status: raw.status,
      statusText: raw.statusText,
      durationMs: raw.durationMs,
      requestSize: raw.requestSize,
      responseSize: raw.responseSize,
      resourceType: raw.resourceType,
      failed: raw.failed,
      failureReason: raw.failureReason,
    };

    return this.privacy.applyToNetworkEvent(event, this.options.ignoredDomains ?? []);
  }

  wrapRrwebEvent(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    rrwebEvent: any,
  ): RrwebEventEnvelope {
    return {
      sessionId: this.options.sessionId,
      sequenceNumber: this.nextSeq(),
      event: rrwebEvent,
    };
  }

  processCustom(name: string, data: Record<string, unknown>, absoluteMs: number): EchoEvent {
    return {
      ...this.baseFields(absoluteMs),
      type: 'custom',
      name,
      data,
    };
  }

  reset(): void {
    this.sequenceCounter = 0;
  }
}
