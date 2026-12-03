import { describe, it, expect, vi } from 'vitest';

vi.mock('@/lib/auth', () => ({
  requireOwnerSession: vi.fn().mockResolvedValue({
    ok: false,
    status: 403,
    error: 'Forbidden: owner account required.',
  }),
}));

describe('admin API & action authorization (Review Focus pin)', () => {
  it('blocks non-owner requests to /api/admin/export with 403', async () => {
    const { GET } = await import('@/app/api/admin/export/route');
    const res = await GET();
    expect(res.status).toBe(403);
  });
});
