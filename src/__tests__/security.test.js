import { describe, it, expect } from 'vitest';
import { sanitizeText, escapeHtml, safeRedirectPath } from '../utils/sanitize';
import { getCsrfToken, validateCsrfToken, rotateCsrfToken } from '../utils/csrf';
import { validateEmail, validatePassword, validateName, validateZip } from '../utils/validation';

describe('XSS sanitizing', () => {
  it('removes script tags and HTML', () => {
    expect(sanitizeText('<script>alert("x")</script>Spencer')).toBe('alert("x")Spencer');
    expect(sanitizeText('<img src=x onerror=alert(1)>Hi')).toBe('Hi');
  });

  it('removes javascript: URLs and inline event handlers', () => {
    expect(sanitizeText('javascript:alert(1)')).toBe('alert(1)');
    expect(sanitizeText('x onclick=steal()')).toBe('x steal()');
  });

  it('trims and limits length', () => {
    expect(sanitizeText('   hello   ')).toBe('hello');
    expect(sanitizeText('a'.repeat(500), 10)).toHaveLength(10);
    expect(sanitizeText(null)).toBe('');
  });

  it('escapes HTML characters', () => {
    expect(escapeHtml('<b>"Tom" & \'Jerry\'</b>')).toBe(
      '&lt;b&gt;&quot;Tom&quot; &amp; &#39;Jerry&#39;&lt;/b&gt;'
    );
  });

  it('only allows internal redirect paths', () => {
    expect(safeRedirectPath('/checkout')).toBe('/checkout');
    expect(safeRedirectPath('https://evil.com')).toBe('/account');
    expect(safeRedirectPath('//evil.com')).toBe('/account');
    expect(safeRedirectPath(undefined, '/')).toBe('/');
  });
});

describe('CSRF tokens', () => {
  it('keeps the same token during a session', () => {
    const token = getCsrfToken();
    expect(token).toMatch(/^[0-9a-f]{64}$/);
    expect(getCsrfToken()).toBe(token);
  });

  it('accepts the right token and rejects others', () => {
    const token = getCsrfToken();
    expect(validateCsrfToken(token)).toBe(true);
    expect(validateCsrfToken('forged')).toBe(false);
    expect(validateCsrfToken(undefined)).toBe(false);
  });

  it('issues a new token when rotated', () => {
    const first = getCsrfToken();
    const second = rotateCsrfToken();
    expect(second).not.toBe(first);
    expect(validateCsrfToken(first)).toBe(false);
  });
});

describe('form validation', () => {
  it('checks email format', () => {
    expect(validateEmail('')).toBe('Email is required.');
    expect(validateEmail('spencer@')).toBe('Enter a valid email address.');
    expect(validateEmail('spencer@example.com')).toBe('');
  });

  it('requires strong enough passwords', () => {
    expect(validatePassword('short1')).toMatch(/at least 8/);
    expect(validatePassword('allletters')).toMatch(/letter and one number/);
    expect(validatePassword('saints2027')).toBe('');
  });

  it('checks names and ZIP codes', () => {
    expect(validateName(' ')).toBe('Name is required.');
    expect(validateName('<script>')).toMatch(/only use letters/);
    expect(validateName("D'Angelo O'Neal")).toBe('');
    expect(validateZip('14225')).toBe('');
    expect(validateZip('!!')).toMatch(/valid/);
  });
});
