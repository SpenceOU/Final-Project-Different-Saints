import { describe, it, expect } from 'vitest';
import { register, login, getUserFromToken, AuthError } from '../services/authService';
import { getCsrfToken } from '../utils/csrf';
import { decodeToken } from '../utils/jwt';
import { TEST_USER } from './authHelpers';

const withCsrf = (details) => ({ ...details, csrfToken: getCsrfToken() });

describe('authService (mock backend)', () => {
  it('registers a user and returns a JWT', async () => {
    const { token, user } = await register(withCsrf(TEST_USER));
    expect(user).toMatchObject({ name: 'Spencer Utomi', email: 'spencer@example.com' });
    expect(decodeToken(token).sub).toBe('spencer@example.com');
  });

  it('never stores the plain password', async () => {
    await register(withCsrf(TEST_USER));
    const stored = localStorage.getItem('ds-users');
    expect(stored).not.toContain(TEST_USER.password);
    expect(JSON.parse(stored)['spencer@example.com'].passwordHash).toMatch(/^[0-9a-f]{64}$/);
  });

  it('blocks duplicate emails (case-insensitive)', async () => {
    await register(withCsrf(TEST_USER));
    await expect(register(withCsrf({ ...TEST_USER, email: 'SPENCER@example.com' }))).rejects.toThrow(
      'An account with that email already exists.'
    );
  });

  it('logs in with the right password', async () => {
    await register(withCsrf(TEST_USER));
    const { user } = await login(withCsrf({ email: TEST_USER.email, password: TEST_USER.password }));
    expect(user.name).toBe('Spencer Utomi');
  });

  it('gives the same error for a wrong password and an unknown email', async () => {
    await register(withCsrf(TEST_USER));
    const wrong = login(withCsrf({ email: TEST_USER.email, password: 'wrongpass1' }));
    const unknown = login(withCsrf({ email: 'nobody@example.com', password: 'whatever1' }));
    await expect(wrong).rejects.toThrow('Incorrect email or password.');
    await expect(unknown).rejects.toThrow('Incorrect email or password.');
  });

  it('rejects requests without a valid CSRF token', async () => {
    getCsrfToken();
    const attempt = register({ ...TEST_USER, csrfToken: 'forged' });
    await expect(attempt).rejects.toBeInstanceOf(AuthError);
    await expect(register({ ...TEST_USER, csrfToken: 'forged' })).rejects.toThrow(/form expired/);
  });

  it('sanitizes the name before saving it', async () => {
    const { user } = await register(withCsrf({ ...TEST_USER, name: '<b>Spencer</b>' }));
    expect(user.name).toBe('Spencer');
  });

  it('rejects weak passwords on the server side too', async () => {
    await expect(register(withCsrf({ ...TEST_USER, password: 'password' }))).rejects.toThrow(/letter and one number/);
  });

  it('looks up the user from a valid token, but not a tampered one', async () => {
    const { token } = await register(withCsrf(TEST_USER));
    expect(await getUserFromToken(token)).toMatchObject({ email: TEST_USER.email });
    expect(await getUserFromToken(token.slice(0, -2) + 'xx')).toBeNull();
  });
});
