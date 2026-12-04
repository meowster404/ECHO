import { v4 as uuidv4 } from 'uuid';
import type { NetworkEvent } from '@echo/types';

type NetworkEventRaw = Omit<
  NetworkEvent,
  'id' | 'sessionId' | 'timestamp' | 'absoluteTimestamp' | 'sequenceNumber' | 'type'
> & { absoluteMs: number };

interface NetworkCaptureOptions {
  onEvent: (raw: NetworkEventRaw) => Promise<void>;
  ignoredDomains?: string[];
}

/**
 * NetworkCapture instruments fetch and XMLHttpRequest to capture
 * request/response metadata.
 *
 * Limitations (documented, not hidden):
 *  - Request and response BODIES are never captured.
 *  - Cookie and Authorization headers are stripped by PrivacyFilter downstream.
 *  - Browser extensions cannot intercept requests from other extensions.
 *  - Timing is approximate (measured at JS level, not network layer).
 */
export class NetworkCapture {
  private originalFetch: typeof window.fetch | null = null;
  private OriginalXHR: typeof XMLHttpRequest | null = null;

  constructor(private readonly opts: NetworkCaptureOptions) {}

  start(): void {
    this.interceptFetch();
    this.interceptXHR();
  }

  stop(): void {
    if (this.originalFetch) {
      window.fetch = this.originalFetch;
      this.originalFetch = null;
    }
    if (this.OriginalXHR) {
      window.XMLHttpRequest = this.OriginalXHR;
      this.OriginalXHR = null;
    }
  }

  private interceptFetch(): void {
    const original = window.fetch.bind(window);
    this.originalFetch = original;
    const { onEvent } = this.opts;

    window.fetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
      const requestId = uuidv4();
      const startMs = Date.now();

      const url = typeof input === 'string'
        ? input
        : input instanceof URL
          ? input.href
          : input.url;

      void onEvent({
        requestId,
        phase: 'request',
        method: init?.method?.toUpperCase() ?? 'GET',
        url,
        resourceType: 'fetch',
        failed: false,
        absoluteMs: startMs,
      });

      try {
        const response = await original(input, init);
        const endMs = Date.now();

        void onEvent({
          requestId,
          phase: 'response',
          method: init?.method?.toUpperCase() ?? 'GET',
          url,
          status: response.status,
          statusText: response.statusText,
          durationMs: endMs - startMs,
          resourceType: 'fetch',
          failed: !response.ok,
          absoluteMs: endMs,
        });

        return response;
      } catch (err) {
        const endMs = Date.now();
        void onEvent({
          requestId,
          phase: 'error',
          method: init?.method?.toUpperCase() ?? 'GET',
          url,
          durationMs: endMs - startMs,
          resourceType: 'fetch',
          failed: true,
          failureReason: err instanceof Error ? err.message : String(err),
          absoluteMs: endMs,
        });
        throw err;
      }
    };
  }

  private interceptXHR(): void {
    const OrigXHR = window.XMLHttpRequest;
    this.OriginalXHR = OrigXHR;
    const { onEvent } = this.opts;

    window.XMLHttpRequest = class InstrumentedXHR extends OrigXHR {
      private _echoRequestId = uuidv4();
      private _echoMethod = 'GET';
      private _echoUrl = '';
      private _echoStartMs = 0;

      open(method: string, url: string | URL, ...rest: [boolean?, string?, string?]): void {
        this._echoMethod = method.toUpperCase();
        this._echoUrl = url.toString();
        super.open(method, url, ...(rest as [boolean, string?, string?]));
      }

      send(body?: Document | XMLHttpRequestBodyInit | null): void {
        this._echoStartMs = Date.now();

        void onEvent({
          requestId: this._echoRequestId,
          phase: 'request',
          method: this._echoMethod,
          url: this._echoUrl,
          resourceType: 'xhr',
          failed: false,
          absoluteMs: this._echoStartMs,
        });

        this.addEventListener('loadend', () => {
          const endMs = Date.now();
          const failed = this.status === 0 || this.status >= 400;

          void onEvent({
            requestId: this._echoRequestId,
            phase: failed && this.status === 0 ? 'error' : 'response',
            method: this._echoMethod,
            url: this._echoUrl,
            status: this.status,
            statusText: this.statusText,
            durationMs: endMs - this._echoStartMs,
            resourceType: 'xhr',
            failed,
            absoluteMs: endMs,
          });
        });

        super.send(body);
      }
    };
  }
}
