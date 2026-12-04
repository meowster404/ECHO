import type { RecordingOptions, RecordingState } from '@echo/types';

export type CaptureControllerEvents = {
  onStateChange: (state: RecordingState) => void;
  onError: (err: Error) => void;
};

/**
 * CaptureController manages the recording lifecycle.
 *
 * This module runs in the browser (content script / injected context).
 * It does NOT import rrweb directly — the actual rrweb record() call
 * happens in the content script where the page DOM is accessible.
 * This class manages state and delegates to callbacks.
 */
export class CaptureController {
  private state: RecordingState = 'idle';
  private startMs = 0;
  private pauseMs = 0;
  private totalPausedMs = 0;

  constructor(
    private readonly options: RecordingOptions,
    private readonly handlers: CaptureControllerEvents,
  ) {}

  get currentState(): RecordingState {
    return this.state;
  }

  get elapsedMs(): number {
    if (this.state === 'idle' || this.startMs === 0) return 0;
    if (this.state === 'paused') {
      return this.pauseMs - this.startMs - this.totalPausedMs;
    }
    return Date.now() - this.startMs - this.totalPausedMs;
  }

  get sessionStartMs(): number {
    return this.startMs;
  }

  start(): void {
    if (this.state !== 'idle') {
      throw new Error(`Cannot start from state: ${this.state}`);
    }
    this.startMs = Date.now();
    this.totalPausedMs = 0;
    this.transition('recording');
  }

  pause(): void {
    if (this.state !== 'recording') {
      throw new Error(`Cannot pause from state: ${this.state}`);
    }
    this.pauseMs = Date.now();
    this.transition('paused');
  }

  resume(): void {
    if (this.state !== 'paused') {
      throw new Error(`Cannot resume from state: ${this.state}`);
    }
    this.totalPausedMs += Date.now() - this.pauseMs;
    this.transition('recording');
  }

  stop(): void {
    if (this.state === 'idle' || this.state === 'stopped') {
      throw new Error(`Cannot stop from state: ${this.state}`);
    }
    this.transition('stopped');
  }

  reset(): void {
    this.state = 'idle';
    this.startMs = 0;
    this.pauseMs = 0;
    this.totalPausedMs = 0;
  }

  private transition(next: RecordingState): void {
    this.state = next;
    try {
      this.handlers.onStateChange(next);
    } catch (err) {
      this.handlers.onError(err instanceof Error ? err : new Error(String(err)));
    }
  }
}
