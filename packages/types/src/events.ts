import { z } from 'zod';

// ─── Base Event ──────────────────────────────────────────────────────────────

export const BaseEchoEventSchema = z.object({
  id: z.string(),
  sessionId: z.string().uuid(),
  timestamp: z.number(), // ms since session start
  absoluteTimestamp: z.number(), // Unix ms
  sequenceNumber: z.number().int().nonnegative(),
});

// ─── Console Event ───────────────────────────────────────────────────────────

export const ConsoleEventSchema = BaseEchoEventSchema.extend({
  type: z.literal('console'),
  level: z.enum(['error', 'warn', 'info', 'log']),
  // args serialized to safe strings — no raw objects stored
  message: z.string(),
  stack: z.string().optional(),
});
export type ConsoleEvent = z.infer<typeof ConsoleEventSchema>;

// ─── Network Event ───────────────────────────────────────────────────────────

export const NetworkEventSchema = BaseEchoEventSchema.extend({
  type: z.literal('network'),
  requestId: z.string(),
  phase: z.enum(['request', 'response', 'error']),
  method: z.string(),
  // URL with sensitive query params already redacted
  url: z.string(),
  status: z.number().optional(),
  statusText: z.string().optional(),
  durationMs: z.number().optional(),
  requestSize: z.number().optional(),
  responseSize: z.number().optional(),
  resourceType: z.enum(['fetch', 'xhr', 'other']),
  failed: z.boolean().default(false),
  failureReason: z.string().optional(),
});
export type NetworkEvent = z.infer<typeof NetworkEventSchema>;

// ─── Custom Event ────────────────────────────────────────────────────────────

export const CustomEventSchema = BaseEchoEventSchema.extend({
  type: z.literal('custom'),
  name: z.string(),
  // Data must be JSON-serializable; no functions or class instances
  data: z.record(z.unknown()),
});
export type CustomEvent = z.infer<typeof CustomEventSchema>;

// ─── Screenshot Event ────────────────────────────────────────────────────────

export const ScreenshotEventSchema = BaseEchoEventSchema.extend({
  type: z.literal('screenshot'),
  trigger: z.enum(['manual', 'error', 'start', 'stop']),
  // filename references attachments/ in the .echo archive
  filename: z.string(),
});
export type ScreenshotEvent = z.infer<typeof ScreenshotEventSchema>;

// ─── Union ───────────────────────────────────────────────────────────────────

export const EchoEventSchema = z.discriminatedUnion('type', [
  ConsoleEventSchema,
  NetworkEventSchema,
  CustomEventSchema,
  ScreenshotEventSchema,
]);
export type EchoEvent = z.infer<typeof EchoEventSchema>;

// ─── rrweb event envelope ────────────────────────────────────────────────────
// We store raw rrweb events separately in events.ndjson; this type is used
// for the in-memory buffer and processing pipeline only.

export interface RrwebEventEnvelope {
  sessionId: string;
  sequenceNumber: number;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  event: any; // rrweb's own EventType — typed via @rrweb/types if available
}
