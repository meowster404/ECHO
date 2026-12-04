import { z } from 'zod';

// ─── .echo Manifest v1 ───────────────────────────────────────────────────────

export const EchoManifestSchema = z.object({
  format: z.literal('echo'),
  formatVersion: z.literal('1.0.0'),
  sessionId: z.string().uuid(),
  createdAt: z.string().datetime(),
  durationMs: z.number().nonnegative(),
  application: z.object({
    url: z.string().url(),
    title: z.string(),
  }),
  environment: z.object({
    browser: z.string(),
    browserVersion: z.string(),
    os: z.string(),
    platform: z.string(),
  }),
  recording: z.object({
    dom: z.boolean(),
    console: z.boolean(),
    network: z.boolean(),
    screenshots: z.boolean(),
  }),
  counts: z.object({
    rrwebEvents: z.number().int().nonnegative(),
    consoleEvents: z.number().int().nonnegative(),
    networkEvents: z.number().int().nonnegative(),
    screenshots: z.number().int().nonnegative(),
  }),
  files: z.array(z.string()),
  // SHA-256 hex of each file listed in `files`, same order
  checksums: z.record(z.string()),
  privacy: z.object({
    inputsMasked: z.boolean(),
    privateElementsBlocked: z.boolean(),
    sensitiveHeadersRedacted: z.boolean(),
  }),
});

export type EchoManifest = z.infer<typeof EchoManifestSchema>;

// ─── Archive read result ─────────────────────────────────────────────────────

export interface EchoArchiveContents {
  manifest: EchoManifest;
  metadata: unknown;
  rrwebEvents: unknown[];
  consoleEvents: unknown[];
  networkEvents: unknown[];
  environment: unknown;
  attachmentNames: string[];
}
