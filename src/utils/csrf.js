// CSRF (Cross-Site Request Forgery) protection using the "synchronizer token" pattern.
// Each browser tab gets a random token stored in sessionStorage. Every form sends the token
// in a hidden field, and the (mock) server rejects any request whose token doesn't match.
// A malicious site can't read our sessionStorage, so it can't forge a valid request.

const CSRF_KEY = 'ds-csrf-token';

function randomToken() {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export function getCsrfToken() {
  let token = sessionStorage.getItem(CSRF_KEY);
  if (!token) {
    token = randomToken();
    sessionStorage.setItem(CSRF_KEY, token);
  }
  return token;
}

export function validateCsrfToken(token) {
  const expected = sessionStorage.getItem(CSRF_KEY);
  return Boolean(expected) && token === expected;
}

// New token after login/logout so an old token can't be reused
export function rotateCsrfToken() {
  sessionStorage.removeItem(CSRF_KEY);
  return getCsrfToken();
}
