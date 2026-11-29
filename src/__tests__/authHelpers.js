import * as authService from '../services/authService';
import { getCsrfToken } from '../utils/csrf';
import { SESSION_KEY } from '../contexts/AuthContext';

export const TEST_USER = { name: 'Spencer Utomi', email: 'spencer@example.com', password: 'saints2027' };

// Create an account and save its session, as if the user had already logged in
export async function loginAsTestUser(overrides = {}) {
  const details = { ...TEST_USER, ...overrides };
  const { token, user } = await authService.register({ ...details, csrfToken: getCsrfToken() });
  sessionStorage.setItem(SESSION_KEY, token);
  return { token, user };
}

// Create an account WITHOUT logging in
export async function createAccount(overrides = {}) {
  const details = { ...TEST_USER, ...overrides };
  await authService.register({ ...details, csrfToken: getCsrfToken() });
  sessionStorage.removeItem(SESSION_KEY);
  return details;
}
