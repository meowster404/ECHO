import { describe, it, expect } from 'vitest';
import { PrivacyFilter } from './privacy-filter.js';

const filter = new PrivacyFilter();

describe('PrivacyFilter.redactUrl', () => {
  it('redacts token query param', () => {
    const url = 'https://api.example.com/data?token=abc123&page=1';
    const result = filter.redactUrl(url);
    expect(result).toContain('token=%5BREDACTED%5D');
    expect(result).toContain('page=1');
    expect(result).not.toContain('abc123');
  });

  it('redacts access_token', () => {
    const url = 'https://api.example.com/auth?access_token=secret&foo=bar';
    const result = filter.redactUrl(url);
    expect(result).not.toContain('secret');
    expect(result).toContain('foo=bar');
  });

  it('leaves non-sensitive params untouched', () => {
    const url = 'https://example.com/search?q=hello&sort=asc';
    expect(filter.redactUrl(url)).toBe(url);
  });

  it('handles malformed URLs gracefully', () => {
    expect(filter.redactUrl('not-a-url')).toBe('not-a-url');
  });
});

describe('PrivacyFilter.redactHeaders', () => {
  it('redacts Authorization header', () => {
    const headers = { Authorization: 'Bearer abc', 'Content-Type': 'application/json' };
    const result = filter.redactHeaders(headers);
    expect(result['Authorization']).toBe('[REDACTED]');
    expect(result['Content-Type']).toBe('application/json');
  });

  it('redacts cookie header case-insensitively', () => {
    const headers = { cookie: 'session=xyz', accept: '*/*' };
    const result = filter.redactHeaders(headers);
    expect(result['cookie']).toBe('[REDACTED]');
  });
});

describe('PrivacyFilter.isUrlIgnored', () => {
  it('ignores exact domain match', () => {
    expect(filter.isUrlIgnored('https://analytics.internal/track', ['analytics.internal'])).toBe(true);
  });

  it('ignores subdomain match', () => {
    expect(filter.isUrlIgnored('https://sub.ignored.com/path', ['ignored.com'])).toBe(true);
  });

  it('does not ignore unrelated domain', () => {
    expect(filter.isUrlIgnored('https://example.com/api', ['ignored.com'])).toBe(false);
  });
});

describe('PrivacyFilter.sanitizeConsoleMessage', () => {
  it('redacts Bearer tokens', () => {
    const msg = 'Request sent with Authorization: Bearer eyJhbGciOiJIUzI1NiJ9.payload.sig';
    const result = filter.sanitizeConsoleMessage(msg);
    expect(result).not.toContain('eyJhbGciOiJIUzI1NiJ9');
    expect(result).toContain('Bearer [REDACTED]');
  });
});
