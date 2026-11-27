import { describe, it, expect } from 'vitest';
import { createToken, decodeToken, isTokenExpired, verifyToken } from '../utils/jwt';

const KEY = 'test-key';

describe('JWT helpers', () => {
  it('creates a three-part token with the claims in the payload', async () => {
    const token = await createToken({ sub: 'a@b.com', name: 'A' }, KEY, 60);
    expect(token.split('.')).toHaveLength(3);
    const payload = decodeToken(token);
    expect(payload.sub).toBe('a@b.com');
    expect(payload.exp - payload.iat).toBe(60);
  });

  it('verifies a valid token', async () => {
    const token = await createToken({ sub: 'a@b.com' }, KEY, 60);
    expect(await verifyToken(token, KEY)).toMatchObject({ sub: 'a@b.com' });
  });

  it('rejects a token whose payload was edited', async () => {
    const token = await createToken({ sub: 'a@b.com', role: 'customer' }, KEY, 60);
    const [header, , signature] = token.split('.');
    const forged = btoa(JSON.stringify({ sub: 'a@b.com', role: 'admin', exp: 9999999999 }))
      .replace(/=+$/, '');
    expect(await verifyToken(`${header}.${forged}.${signature}`, KEY)).toBeNull();
  });

  it('rejects a token signed with a different key', async () => {
    const token = await createToken({ sub: 'a@b.com' }, 'other-key', 60);
    expect(await verifyToken(token, KEY)).toBeNull();
  });

  it('treats expired tokens as invalid', async () => {
    const token = await createToken({ sub: 'a@b.com' }, KEY, -10);
    expect(isTokenExpired(token)).toBe(true);
    expect(await verifyToken(token, KEY)).toBeNull();
  });

  it('handles garbage input safely', async () => {
    expect(decodeToken('not-a-token')).toBeNull();
    expect(isTokenExpired('abc')).toBe(true);
    expect(await verifyToken('a.b', KEY)).toBeNull();
    expect(await verifyToken(undefined, KEY)).toBeNull();
  });
});
