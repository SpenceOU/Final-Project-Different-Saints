// XSS protection for user input.
// React already escapes anything rendered with {curly braces}, and this app never uses
// dangerouslySetInnerHTML. These helpers are a second layer: they clean input BEFORE it is
// stored, so saved data can never contain script tags or javascript: links.

// eslint-disable-next-line no-control-regex -- removing control characters is the point
const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

// Clean free text: remove HTML tags, angle brackets, script URLs, and control characters
export function sanitizeText(value, maxLength = 200) {
  if (typeof value !== 'string') return '';
  return value
    .replace(CONTROL_CHARS, '')
    .replace(/<[^>]*>/g, '')
    .replace(/[<>]/g, '')
    .replace(/javascript:/gi, '')
    .replace(/\bon\w+\s*=/gi, '')
    .trim()
    .slice(0, maxLength);
}

// Escape characters that have meaning in HTML (for any place text is put into markup)
export function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Only allow internal paths for redirects (stops "open redirect" attacks like ?from=https://evil.com)
export function safeRedirectPath(path, fallback = '/account') {
  if (typeof path !== 'string') return fallback;
  if (!path.startsWith('/') || path.startsWith('//')) return fallback;
  return path;
}
