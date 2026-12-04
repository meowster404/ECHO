// Headers that must never appear in captured network events
export const SENSITIVE_HEADERS = new Set([
  'authorization',
  'cookie',
  'set-cookie',
  'x-auth-token',
  'x-api-key',
  'x-access-token',
  'x-csrf-token',
  'proxy-authorization',
]);

// Query parameter names whose values must be redacted
export const SENSITIVE_URL_PARAMS = new Set([
  'token',
  'access_token',
  'refresh_token',
  'api_key',
  'apikey',
  'secret',
  'password',
  'passwd',
  'pwd',
  'auth',
  'key',
  'session',
  'sessionid',
  'sid',
  'jwt',
]);

// Input element types that must always be masked
export const ALWAYS_MASKED_INPUT_TYPES = new Set([
  'password',
  'hidden',
]);
