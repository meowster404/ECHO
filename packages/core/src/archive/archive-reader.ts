import JSZip from 'jszip';
import { EchoManifestSchema } from '@echo/types';
import type { EchoArchiveContents } from '@echo/types';

// Max decompressed size: 500 MB safety limit
const MAX_DECOMPRESSED_BYTES = 500 * 1024 * 1024;

export class ArchiveReader {
  /**
   * Read and validate a .echo archive from a Blob or ArrayBuffer.
   *
   * Security:
   *  - Validates manifest against Zod schema before trusting any paths
   *  - Rejects path traversal (../) in archive entries
   *  - Enforces decompression size limit
   *  - Never executes any content from the archive
   */
  async read(input: Blob | ArrayBuffer): Promise<EchoArchiveContents> {
    const zip = await JSZip.loadAsync(input);

    // ── Validate no path traversal ──────────────────────────────────────────
    for (const filename of Object.keys(zip.files)) {
      if (filename.includes('../') || filename.startsWith('/')) {
        throw new Error(`Archive contains unsafe path: ${filename}`);
      }
    }

    // ── Read and parse manifest ─────────────────────────────────────────────
    const manifestFile = zip.file('manifest.json');
    if (!manifestFile) {
      throw new Error('Archive is missing manifest.json');
    }

    const manifestText = await manifestFile.async('string');
    const manifestRaw = JSON.parse(manifestText) as unknown;
    const manifest = EchoManifestSchema.parse(manifestRaw);

    // ── Verify declared files exist ─────────────────────────────────────────
    for (const declaredFile of manifest.files) {
      if (!zip.file(declaredFile)) {
        throw new Error(`Manifest declares file not found in archive: ${declaredFile}`);
      }
    }

    // ── Read session files ──────────────────────────────────────────────────
    const readNdjson = async (path: string): Promise<unknown[]> => {
      const file = zip.file(path);
      if (!file) return [];
      const text = await file.async('string');
      if (text.length > MAX_DECOMPRESSED_BYTES) {
        throw new Error(`File ${path} exceeds decompression size limit`);
      }
      return text
        .split('\n')
        .filter((line) => line.trim().length > 0)
        .map((line) => JSON.parse(line) as unknown);
    };

    const readJson = async (path: string): Promise<unknown> => {
      const file = zip.file(path);
      if (!file) return null;
      const text = await file.async('string');
      return JSON.parse(text) as unknown;
    };

    const [metadata, rrwebEvents, consoleEvents, networkEvents, environment] = await Promise.all([
      readJson('session/metadata.json'),
      readNdjson('session/events.ndjson'),
      readNdjson('session/console.ndjson'),
      readNdjson('session/network.ndjson'),
      readJson('environment/browser.json'),
    ]);

    // ── Collect attachment names ────────────────────────────────────────────
    const attachmentNames = Object.keys(zip.files)
      .filter((name) => name.startsWith('attachments/') && !name.endsWith('/'))
      .map((name) => name.replace('attachments/', ''));

    return {
      manifest,
      metadata,
      rrwebEvents,
      consoleEvents,
      networkEvents,
      environment,
      attachmentNames,
    };
  }
}
