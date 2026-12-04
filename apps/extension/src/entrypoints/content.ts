import { defineContentScript } from 'wxt/sandbox';
import { EchoDatabase } from '@echo/core/storage';
import { EventProcessor } from '@echo/core/processor';
import { ArchiveWriter } from '@echo/core/archive';
import { CaptureController } from '@echo/core/capture';
import { DEFAULT_RECORDING_OPTIONS } from '@echo/types';
import type { ExtensionMessage, ExtensionResponse, RecordingOptions } from '@echo/types';
import { v4 as uuidv4 } from 'uuid';
import { ConsoleCapture } from '../recording/console-capture.js';
import { NetworkCapture } from '../recording/network-capture.js';

/**
 * Content Script — Page Recording Coordinator
 *
 * Runs in the page's context. Manages:
 *  - rrweb record() lifecycle
 *  - Console interception
 *  - Network interception (fetch/XHR)
 *  - Persisting all events to IndexedDB
 *  - Exporting .echo archives
 *
 * This is the ONLY place rrweb runs — it needs page DOM access.
 */
export default defineContentScript({
  matches: ['<all_urls>'],
  runAt: 'document_idle',

  async main() {
    const db = new EchoDatabase();
    let controller: CaptureController | null = null;
    let processor: EventProcessor | null = null;
    let consoleCapture: ConsoleCapture | null = null;
    let networkCapture: NetworkCapture | null = null;
    let stopRrweb: (() => void) | null = null;
    let currentSessionId: string | null = null;
    let rrwebBuffer: ReturnType<typeof import('../recording/rrweb-recorder.js').createRrwebBuffer> | null = null;

    // Recover any in-progress session on page load
    const existing = await db.getActiveSession();
    if (existing) {
      currentSessionId = existing.sessionId;
    }

    chrome.runtime.onMessage.addListener(
      (message: ExtensionMessage, _sender, sendResponse: (r: ExtensionResponse) => void) => {
        handleMessage(message, sendResponse);
        return true;
      },
    );

    // Send ready signal to background
    chrome.runtime.sendMessage({ type: 'CONTENT_READY' } satisfies ExtensionMessage);

    // ── Message handler ─────────────────────────────────────────────────────

    async function handleMessage(
      message: ExtensionMessage,
      sendResponse: (r: ExtensionResponse) => void,
    ): Promise<void> {
      try {
        switch (message.type) {
          case 'START_RECORDING':
            await startRecording(message.options ?? DEFAULT_RECORDING_OPTIONS);
            sendResponse({ type: 'RECORDING_STARTED', sessionId: currentSessionId! });
            break;

          case 'STOP_RECORDING':
            await stopRecording();
            sendResponse({ type: 'RECORDING_STOPPED', sessionId: currentSessionId! });
            break;

          case 'PAUSE_RECORDING':
            controller?.pause();
            sendResponse({ type: 'OK' });
            break;

          case 'RESUME_RECORDING':
            controller?.resume();
            sendResponse({ type: 'OK' });
            break;

          case 'EXPORT_SESSION':
            await exportSession(sendResponse);
            break;

          default:
            sendResponse({ type: 'OK' });
        }
      } catch (err) {
        sendResponse({
          type: 'ERROR',
          message: err instanceof Error ? err.message : 'Content script error',
        });
      }
    }

    // ── Start recording ─────────────────────────────────────────────────────

    async function startRecording(options: RecordingOptions): Promise<void> {
      const sessionId = uuidv4();
      currentSessionId = sessionId;

      const startedAt = new Date().toISOString();
      const startMs = Date.now();

      const environment = captureEnvironment();
      const metadata = {
        sessionId,
        startedAt,
        url: location.href,
        title: document.title,
        environment,
      };

      // Persist session immediately so it survives worker suspension
      await db.saveSession({
        sessionId,
        metadata,
        state: 'recording',
        createdAt: startMs,
        updatedAt: startMs,
      });

      processor = new EventProcessor({ sessionId, sessionStartMs: startMs });
      controller = new CaptureController(options, {
        onStateChange: async (state) => {
          if (state === 'stopped' || state === 'paused') {
            await db.updateSessionState(sessionId, state === 'stopped' ? 'stopped' : 'paused');
          }
          if (state === 'recording' && controller?.currentState === 'paused') {
            await db.updateSessionState(sessionId, 'recording');
          }
        },
        onError: (err) => {
          console.error('[ECHO] CaptureController error:', err);
        },
      });

      // ── Start rrweb ───────────────────────────────────────────────────────
      const { startRrweb } = await import('../recording/rrweb-recorder.js');
      const result = startRrweb({
        sessionId,
        options,
        onChunk: async (events) => {
          if (processor) {
            const wrapped = events.map((e) => processor!.wrapRrwebEvent(e));
            await db.appendRrwebChunk(sessionId, wrapped);
          }
        },
      });
      stopRrweb = result.stop;

      // ── Start console capture ─────────────────────────────────────────────
      if (options.captureConsole) {
        consoleCapture = new ConsoleCapture({
          level: options.consoleLevel,
          onEvent: async (raw) => {
            if (processor) {
              const event = processor.processConsole(raw);
              await db.appendEchoEvent(sessionId, event);
            }
          },
        });
        consoleCapture.start();
      }

      // ── Start network capture ─────────────────────────────────────────────
      if (options.captureNetwork) {
        networkCapture = new NetworkCapture({
          onEvent: async (raw) => {
            if (processor) {
              const event = processor.processNetwork(raw);
              if (event) {
                await db.appendEchoEvent(sessionId, event);
              }
            }
          },
          ignoredDomains: options.ignoredDomains,
        });
        networkCapture.start();
      }

      controller.start();
    }

    // ── Stop recording ──────────────────────────────────────────────────────

    async function stopRecording(): Promise<void> {
      controller?.stop();
      stopRrweb?.();
      consoleCapture?.stop();
      networkCapture?.stop();

      if (currentSessionId) {
        await db.updateSessionState(currentSessionId, 'stopped');
      }
    }

    // ── Export session ──────────────────────────────────────────────────────

    async function exportSession(sendResponse: (r: ExtensionResponse) => void): Promise<void> {
      if (!currentSessionId) {
        sendResponse({ type: 'ERROR', message: 'No session to export' });
        return;
      }

      const session = await db.getSession(currentSessionId);
      if (!session) {
        sendResponse({ type: 'ERROR', message: 'Session not found' });
        return;
      }

      const rrwebChunks = await db.getRrwebChunks(currentSessionId);
      const rrwebEvents = rrwebChunks.flat();
      const echoEvents = await db.getEchoEvents(currentSessionId);
      const consoleEvents = echoEvents.filter((e) => e.type === 'console');
      const networkEvents = echoEvents.filter((e) => e.type === 'network');

      const writer = new ArchiveWriter();
      const blob = await writer.write({
        metadata: {
          ...session.metadata,
          stoppedAt: new Date().toISOString(),
          durationMs: Date.now() - session.createdAt,
        },
        rrwebEvents,
        consoleEvents,
        networkEvents,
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

      // Trigger browser download
      const url = URL.createObjectURL(blob);
      const filename = buildExportFilename(session.metadata.url);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);

      sendResponse({ type: 'EXPORT_READY', filename, sizeBytes: blob.size });
    }
  },
});

function buildExportFilename(pageUrl: string): string {
  let host = 'session';
  try {
    host = new URL(pageUrl).hostname
      .replace(/^www\./, '')
      .replace(/[^a-z0-9]+/gi, '-')
      .replace(/^-+|-+$/g, '')
      .toLowerCase()
      .slice(0, 20) || 'session';
  } catch {
    host = 'session';
  }
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  const stamp = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
  return `echo-${host}-${stamp}.echo`;
}

// ─── Environment capture ──────────────────────────────────────────────────────

function captureEnvironment() {
  const ua = navigator.userAgent;
  const browserInfo = detectBrowser(ua);

  return {
    browser: browserInfo.name,
    browserVersion: browserInfo.version,
    os: detectOS(ua),
    platform: navigator.platform,
    language: navigator.language,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    viewport: {
      width: window.innerWidth,
      height: window.innerHeight,
    },
    screen: {
      width: screen.width,
      height: screen.height,
      pixelRatio: window.devicePixelRatio,
    },
    url: location.href,
    title: document.title,
  };
}

function detectBrowser(ua: string): { name: string; version: string } {
  if (ua.includes('Chrome')) {
    const match = /Chrome\/([\d.]+)/.exec(ua);
    return { name: 'Chrome', version: match?.[1] ?? 'unknown' };
  }
  if (ua.includes('Firefox')) {
    const match = /Firefox\/([\d.]+)/.exec(ua);
    return { name: 'Firefox', version: match?.[1] ?? 'unknown' };
  }
  return { name: 'Unknown', version: 'unknown' };
}

function detectOS(ua: string): string {
  if (ua.includes('Windows')) return 'Windows';
  if (ua.includes('Mac')) return 'macOS';
  if (ua.includes('Linux')) return 'Linux';
  return 'Unknown';
}
