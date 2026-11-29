// Small JWT helper built on the browser's Web Crypto API.
// A JWT is three base64url parts: header.payload.signature
//   header    = which algorithm signed it (HS256)
//   payload   = claims about the user (sub, name, iat, exp)
//   signature = HMAC-SHA256(header.payload, key) so the token can't be edited

const encoder = new TextEncoder();

function base64UrlEncode(input) {
  const bytes = typeof input === 'string' ? encoder.encode(input) : new Uint8Array(input);
  let binary = '';
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlDecode(input) {
  const base64 = input.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

async function hmac(data, key) {
  const cryptoKey = await crypto.subtle.importKey(
    'raw',
    encoder.encode(key),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const signature = await crypto.subtle.sign('HMAC', cryptoKey, encoder.encode(data));
  return base64UrlEncode(signature);
}

// Create a signed token that expires after `expiresInSeconds`
export async function createToken(claims, key, expiresInSeconds) {
  const now = Math.floor(Date.now() / 1000);
  const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = base64UrlEncode(JSON.stringify({ ...claims, iat: now, exp: now + expiresInSeconds }));
  const signature = await hmac(`${header}.${payload}`, key);
  return `${header}.${payload}.${signature}`;
}

// Read the payload WITHOUT checking the signature (safe only for display, never for trust)
export function decodeToken(token) {
  try {
    const [, payload] = token.split('.');
    return JSON.parse(base64UrlDecode(payload));
  } catch {
    return null;
  }
}

export function isTokenExpired(token) {
  const payload = decodeToken(token);
  if (!payload || typeof payload.exp !== 'number') return true;
  return payload.exp * 1000 <= Date.now();
}

// Check the token is well formed, not expired, and the signature matches (not tampered with)
export async function verifyToken(token, key) {
  if (typeof token !== 'string' || token.split('.').length !== 3) return null;
  const [header, payload, signature] = token.split('.');
  const expected = await hmac(`${header}.${payload}`, key);
  if (expected !== signature) return null;
  if (isTokenExpired(token)) return null;
  return decodeToken(token);
}
