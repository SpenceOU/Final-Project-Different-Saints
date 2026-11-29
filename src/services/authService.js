// Mock authentication server.
// This project has no backend, so this file plays the role of one: it stores accounts,
// hashes passwords, checks CSRF tokens, and issues signed JWTs. In production these exact
// steps would run on a server, and the token would be sent back in an httpOnly cookie.

import { config } from '../config/env';
import { createToken, verifyToken } from '../utils/jwt';
import { validateCsrfToken } from '../utils/csrf';
import { sanitizeText } from '../utils/sanitize';
import { validateEmail, validatePassword, validateName } from '../utils/validation';

const USERS_KEY = 'ds-users';
const encoder = new TextEncoder();

export class AuthError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.name = 'AuthError';
    this.status = status;
  }
}

function loadUsers() {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY)) || {};
  } catch {
    return {};
  }
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function toHex(buffer) {
  return Array.from(new Uint8Array(buffer), (b) => b.toString(16).padStart(2, '0')).join('');
}

function randomSalt() {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return toHex(bytes);
}

// Passwords are never stored. We store a salted PBKDF2 hash instead.
export async function hashPassword(password, salt) {
  const keyMaterial = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, [
    'deriveBits'
  ]);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: encoder.encode(salt), iterations: 100000, hash: 'SHA-256' },
    keyMaterial,
    256
  );
  return toHex(bits);
}

function publicUser(record) {
  return { email: record.email, name: record.name, createdAt: record.createdAt };
}

async function issueToken(record) {
  return createToken(
    { sub: record.email, name: record.name },
    config.mockAuthKey,
    config.sessionMinutes * 60
  );
}

function requireCsrf(csrfToken) {
  if (!validateCsrfToken(csrfToken)) {
    throw new AuthError('Your form expired. Please refresh the page and try again.', 403);
  }
}

export async function register({ name, email, password, csrfToken }) {
  requireCsrf(csrfToken);

  const cleanName = sanitizeText(name, 60);
  const cleanEmail = sanitizeText(email, 120).toLowerCase();
  const problem = validateName(cleanName) || validateEmail(cleanEmail) || validatePassword(password);
  if (problem) throw new AuthError(problem);

  const users = loadUsers();
  if (users[cleanEmail]) {
    throw new AuthError('An account with that email already exists.', 409);
  }

  const salt = randomSalt();
  const record = {
    email: cleanEmail,
    name: cleanName,
    salt,
    passwordHash: await hashPassword(password, salt),
    createdAt: new Date().toISOString()
  };
  users[cleanEmail] = record;
  saveUsers(users);

  return { token: await issueToken(record), user: publicUser(record) };
}

export async function login({ email, password, csrfToken }) {
  requireCsrf(csrfToken);

  const cleanEmail = sanitizeText(email, 120).toLowerCase();
  const record = loadUsers()[cleanEmail];
  // Same message for "no account" and "wrong password" so attackers can't find valid emails
  const invalid = new AuthError('Incorrect email or password.', 401);
  if (!record) throw invalid;

  const hash = await hashPassword(password, record.salt);
  if (hash !== record.passwordHash) throw invalid;

  return { token: await issueToken(record), user: publicUser(record) };
}

// Check a saved token and return the user it belongs to (or null if invalid/expired/tampered)
export async function getUserFromToken(token) {
  const payload = await verifyToken(token, config.mockAuthKey);
  if (!payload) return null;
  const record = loadUsers()[payload.sub];
  return record ? publicUser(record) : null;
}
