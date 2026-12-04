import { record } from '@rrweb/record';
import type { RecordingOptions } from '@echo/types';

// rrweb's EventType — using `any` here because @rrweb/record doesn't export
// stable TypeScript types in all versions; we validate structure downstream.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type RrwebEvent = any;

const CHUNK_SIZE = 100; // Persist to IndexedDB every N rrweb events

interface StartRrwebOptions {
  sessionId: string;
  options: RecordingOptions;
  onChunk: (events: RrwebEvent[]) => Promise<void>;
}

interface StartRrwebResult {
  stop: () => void;
}

/**
 * Start rrweb recording on the current page.
 *
 * Events are buffered and flushed to IndexedDB in chunks to avoid memory
 * buildup during long recordings.
 */
export function startRrweb(opts: StartRrwebOptions): StartRrwebResult {
  const buffer: RrwebEvent[] = [];
  let isStopped = false;

  const flushBuffer = async (): Promise<void> => {
    if (buffer.length === 0) return;
    const chunk = buffer.splice(0, buffer.length);
    try {
      await opts.onChunk(chunk);
    } catch (err) {
      console.error('[ECHO] Failed to persist rrweb chunk:', err);
    }
  };

  const stopFn = record({
    // Mask all inputs by default — users can relax this in options
    maskAllInputs: opts.options.maskInputs,
    maskTextFn: opts.options.maskTextContent
      ? (_text: string) => '****'
      : undefined,

    // Block elements marked as private
    blockSelector: opts.options.blockSelectors.join(', ') || '[data-echo-private]',

    // Sampling to reduce overhead
    sampling: {
      mousemove: opts.options.samplingConfig.mouseMoveInterval,
      scroll: opts.options.samplingConfig.scrollInterval,
    },

    emit(event) {
      if (isStopped) return;
      buffer.push(event);

      if (buffer.length >= CHUNK_SIZE) {
        // Fire and forget — errors are caught inside flushBuffer
        void flushBuffer();
      }
    },
  });

  return {
    stop: () => {
      isStopped = true;
      stopFn?.();
      // Final flush — best effort
      void flushBuffer();
    },
  };
}

export function createRrwebBuffer() {
  return { type: 'placeholder' };
}
