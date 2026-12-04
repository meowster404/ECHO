// ─── Extension Message Bus ───────────────────────────────────────────────────
// All messages between popup ↔ background ↔ content script go through
// this typed union. No `any` in the message layer.

import type { RecordingOptions, RecordingState } from './session.js';

export type ExtensionMessage =
  | { type: 'START_RECORDING'; options: RecordingOptions }
  | { type: 'STOP_RECORDING' }
  | { type: 'PAUSE_RECORDING' }
  | { type: 'RESUME_RECORDING' }
  | { type: 'GET_STATUS' }
  | { type: 'EXPORT_SESSION' }
  | { type: 'ADD_SCREENSHOT'; trigger: 'manual' | 'error' | 'start' | 'stop' }
  | { type: 'CONTENT_READY' };

export type ExtensionResponse =
  | { type: 'STATUS'; state: RecordingState; sessionId: string | null; elapsedMs: number }
  | { type: 'RECORDING_STARTED'; sessionId: string }
  | { type: 'RECORDING_STOPPED'; sessionId: string }
  | { type: 'EXPORT_READY'; filename: string; sizeBytes: number }
  | { type: 'ERROR'; message: string }
  | { type: 'OK' };
