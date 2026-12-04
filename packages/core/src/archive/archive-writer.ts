import JSZip from 'jszip';
import type {
  EchoManifest,
  EchoEvent,
  RrwebEventEnvelope,
  SessionMetadata,
} from '@echo/types';

interface WriteArchiveOptions {
  metadata: SessionMetadata;
  rrwebEvents: RrwebEventEnvelope[];
  consoleEvents: EchoEvent[];
  networkEvents: EchoEvent[];
  screenshots: Array<{ filename: string; dataUrl: string }>;
  options: {
    dom: boolean;
    console: boolean;
    network: boolean;
    screenshots: boolean;
    inputsMasked: boolean;
    privateElementsBlocked: boolean;
    sensitiveHeadersRedacted: boolean;
  };
}

/**
 * ArchiveWriter creates a valid .echo ZIP archive from session data.
 *
 * File layout:
 *   manifest.json
 *   session/metadata.json
 *   session/events.ndjson      ← rrweb events
 *   session/console.ndjson
 *   session/network.ndjson
 *   environment/browser.json
 *   attachments/<filename>     ← screenshots
 */
export class ArchiveWriter {
  async write(opts: WriteArchiveOptions): Promise<Blob> {
    const zip = new JSZip();

    // ── Build file contents ─────────────────────────────────────────────────

    const metadataJson = JSON.stringify(opts.metadata, null, 2);
    const rrwebNdjson = opts.rrwebEvents.map((e) => JSON.stringify(e)).join('\n');
    const consoleNdjson = opts.consoleEvents.map((e) => JSON.stringify(e)).join('\n');
    const networkNdjson = opts.networkEvents.map((e) => JSON.stringify(e)).join('\n');
    const environmentJson = JSON.stringify(opts.metadata.environment, null, 2);

    // ── Compute checksums ───────────────────────────────────────────────────

    const fileMap: Record<string, string> = {
      'session/metadata.json': metadataJson,
      'session/events.ndjson': rrwebNdjson,
      'session/console.ndjson': consoleNdjson,
      'session/network.ndjson': networkNdjson,
      'environment/browser.json': environmentJson,
    };

    // Screenshots
    for (const screenshot of opts.screenshots) {
      const base64 = screenshot.dataUrl.split(',')[1] ?? '';
      fileMap[`attachments/${screenshot.filename}`] = base64;
    }

    const checksums: Record<string, string> = {};
    for (const [path, content] of Object.entries(fileMap)) {
      checksums[path] = await sha256Hex(content);
    }

    // ── Build manifest ──────────────────────────────────────────────────────

    const manifest: EchoManifest = {
      format: 'echo',
      formatVersion: '1.0.0',
      sessionId: opts.metadata.sessionId,
      createdAt: opts.metadata.startedAt,
      durationMs: opts.metadata.durationMs ?? 0,
      application: {
        url: opts.metadata.url,
        title: opts.metadata.title,
      },
      environment: {
        browser: opts.metadata.environment.browser,
        browserVersion: opts.metadata.environment.browserVersion,
        os: opts.metadata.environment.os,
        platform: opts.metadata.environment.platform,
      },
      recording: opts.options,
      counts: {
        rrwebEvents: opts.rrwebEvents.length,
        consoleEvents: opts.consoleEvents.length,
        networkEvents: opts.networkEvents.length,
        screenshots: opts.screenshots.length,
      },
      files: Object.keys(fileMap),
      checksums,
      privacy: {
        inputsMasked: opts.options.inputsMasked,
        privateElementsBlocked: opts.options.privateElementsBlocked,
        sensitiveHeadersRedacted: opts.options.sensitiveHeadersRedacted,
      },
    };

    const manifestJson = JSON.stringify(manifest, null, 2);
    checksums['manifest.json'] = await sha256Hex(manifestJson);

    // ── Write to zip ────────────────────────────────────────────────────────

    zip.file('manifest.json', manifestJson);
    zip.file('session/metadata.json', metadataJson);
    zip.file('session/events.ndjson', rrwebNdjson);
    zip.file('session/console.ndjson', consoleNdjson);
    zip.file('session/network.ndjson', networkNdjson);
    zip.file('environment/browser.json', environmentJson);

    for (const screenshot of opts.screenshots) {
      const base64 = screenshot.dataUrl.split(',')[1] ?? '';
      zip.file(`attachments/${screenshot.filename}`, base64, { base64: true });
    }

    return zip.generateAsync({ type: 'blob', compression: 'DEFLATE' });
  }
}

// ─── Utility ─────────────────────────────────────────────────────────────────

async function sha256Hex(input: string): Promise<string> {
  const encoded = new TextEncoder().encode(input);
  const hashBuffer = await crypto.subtle.digest('SHA-256', encoded);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}
