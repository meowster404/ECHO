import { SENSITIVE_HEADERS, SENSITIVE_URL_PARAMS } from './constants.js';
import type { NetworkEvent } from '@echo/types';

/**
 * PrivacyFilter applies redaction rules to captured data before it is stored.
 * Rules here are NOT configurable per-instance — they are always applied.
 * Optional privacy settings in RecordingOptions layer on top of these.
 */
export class PrivacyFilter {
  /**
   * Redact sensitive query parameters from a URL.
   * The URL path and non-sensitive params are preserved.
   */
  redactUrl(raw: string): string {
    let url: URL;
    try {
      url = new URL(raw);
    } catch {
      // Not a parseable URL — return as-is, don't throw
      return raw;
    }

    for (const key of url.searchParams.keys()) {
      if (SENSITIVE_URL_PARAMS.has(key.toLowerCase())) {
        url.searchParams.set(key, '[REDACTED]');
      }
    }

    return url.toString();
  }

  /**
   * Remove sensitive request/response headers from a header map.
   * Returns a new record — does not mutate input.
   */
  redactHeaders(headers: Record<string, string>): Record<string, string> {
    const result: Record<string, string> = {};
    for (const [key, value] of Object.entries(headers)) {
      if (SENSITIVE_HEADERS.has(key.toLowerCase())) {
        result[key] = '[REDACTED]';
      } else {
        result[key] = value;
      }
    }
    return result;
  }

  /**
   * Sanitize a console message to avoid leaking tokens or stack traces
   * that contain file system paths in extensions.
   */
  sanitizeConsoleMessage(message: string): string {
    // Remove anything that looks like a bearer token
    return message.replace(/Bearer\s+[A-Za-z0-9\-._~+/]+=*/gi, 'Bearer [REDACTED]');
  }

  /**
   * Check whether a network event's URL is for a domain that should be excluded.
   */
  isUrlIgnored(url: string, ignoredDomains: string[]): boolean {
    if (ignoredDomains.length === 0) return false;
    try {
      const parsed = new URL(url);
      return ignoredDomains.some(
        (domain) => parsed.hostname === domain || parsed.hostname.endsWith(`.${domain}`),
      );
    } catch {
      return false;
    }
  }

  /**
   * Apply all privacy rules to a network event before storage.
   * Returns a new object — does not mutate input.
   */
  applyToNetworkEvent(event: NetworkEvent, ignoredDomains: string[] = []): NetworkEvent | null {
    if (this.isUrlIgnored(event.url, ignoredDomains)) return null;
    return {
      ...event,
      url: this.redactUrl(event.url),
    };
  }
}
