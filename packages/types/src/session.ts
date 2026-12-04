import { z } from 'zod';

// ─── Recording State ────────────────────────────────────────────────────────

export const RecordingStateSchema = z.enum(['idle', 'recording', 'paused', 'stopped', 'error']);
export type RecordingState = z.infer<typeof RecordingStateSchema>;

// ─── Environment ────────────────────────────────────────────────────────────

export const BrowserEnvironmentSchema = z.object({
  browser: z.string(),
  browserVersion: z.string(),
  os: z.string(),
  platform: z.string(),
  language: z.string(),
  timezone: z.string(),
  viewport: z.object({
    width: z.number(),
    height: z.number(),
  }),
  screen: z.object({
    width: z.number(),
    height: z.number(),
    pixelRatio: z.number(),
  }),
  url: z.string().url(),
  title: z.string(),
});
export type BrowserEnvironment = z.infer<typeof BrowserEnvironmentSchema>;

// ─── Session Metadata ────────────────────────────────────────────────────────

export const SessionMetadataSchema = z.object({
  sessionId: z.string().uuid(),
  startedAt: z.string().datetime(),
  stoppedAt: z.string().datetime().optional(),
  durationMs: z.number().nonnegative().optional(),
  url: z.string().url(),
  title: z.string(),
  environment: BrowserEnvironmentSchema,
});
export type SessionMetadata = z.infer<typeof SessionMetadataSchema>;

// ─── Recording Options ───────────────────────────────────────────────────────

export const RecordingOptionsSchema = z.object({
  captureConsole: z.boolean().default(true),
  captureNetwork: z.boolean().default(true),
  captureScreenshots: z.boolean().default(false),
  maskInputs: z.boolean().default(true),
  maskTextContent: z.boolean().default(false),
  blockSelectors: z.array(z.string()).default(['[data-echo-private]']),
  ignoredDomains: z.array(z.string()).default([]),
  consoleLevel: z.enum(['error', 'warn', 'info', 'log']).default('warn'),
  samplingConfig: z.object({
    mouseMoveInterval: z.number().default(50),
    scrollInterval: z.number().default(100),
  }).default({}),
});
export type RecordingOptions = z.infer<typeof RecordingOptionsSchema>;

export const DEFAULT_RECORDING_OPTIONS: RecordingOptions = RecordingOptionsSchema.parse({});
