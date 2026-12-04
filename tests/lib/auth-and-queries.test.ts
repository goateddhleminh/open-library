import { describe, it, expect } from 'vitest';
import { isOwnerEmail } from '@/lib/auth';
import { createPinSessionToken, verifyAdminPin, verifyPinSessionToken } from '@/lib/pin-auth';
import { normalizeItemQuery } from '@/lib/queries';

describe('owner authorization, PIN sessions & query normalization', () => {
  it('matches owner email case-insensitively and rejects non-owners or blanks', () => {
    expect(isOwnerEmail('Owner@Example.com', 'owner@example.com')).toBe(true);
    expect(isOwnerEmail('hacker@example.com', 'owner@example.com')).toBe(false);
    expect(isOwnerEmail(null, 'owner@example.com')).toBe(false);
    expect(isOwnerEmail('owner@example.com', '')).toBe(false);
  });

  it('verifies admin PIN and signed HMAC session tokens', async () => {
    expect(verifyAdminPin('210709', '210709')).toBe(true);
    expect(verifyAdminPin('000000', '210709')).toBe(false);
    expect(verifyAdminPin('', '210709')).toBe(false);

    const secret = 'test-secret-key-32-chars-minimum';
    const token = await createPinSessionToken(secret);
    expect(await verifyPinSessionToken(token, secret)).toBe(true);
    expect(await verifyPinSessionToken(`${token}tampered`, secret)).toBe(false);
    expect(await verifyPinSessionToken(token, 'wrong-secret')).toBe(false);
  });

  it('normalizes sort, page, and search filters safely', () => {
    expect(normalizeItemQuery({ tab: 'prompts', sort: 'invalid' as never, page: -2 })).toEqual({
      tab: 'prompts',
      categorySlug: undefined,
      tag: undefined,
      tool: undefined,
      search: undefined,
      sort: 'newest',
      page: 1,
      pageSize: 24,
    });
  });
});
