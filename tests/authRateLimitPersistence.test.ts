import { afterEach, describe, expect, it, vi } from 'vitest';

describe('production login rate-limit persistence', () => {
  afterEach(() => {
    vi.doUnmock('../src/server/db');
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  async function loadProductionAuth(dbService: Record<string, ReturnType<typeof vi.fn>>) {
    vi.stubEnv('NODE_ENV', 'production');
    // Vercel mode makes invalid/missing test JWT configuration throw without process.exit.
    vi.stubEnv('VERCEL', '1');
    vi.stubEnv('JWT_SECRET', '');
    vi.doMock('../src/server/db', () => ({ dbService }));
    return import('../src/server/auth');
  }

  it('does not fall back to an in-memory allow decision when the database read fails', async () => {
    const dbService = {
      getLoginAttempt: vi.fn().mockRejectedValue(new Error('database unavailable')),
      upsertLoginAttempt: vi.fn(),
      clearLoginAttempt: vi.fn(),
    };
    const auth = await loadProductionAuth(dbService);

    await expect(auth.checkLoginRateLimit('person@example.test', '203.0.113.10'))
      .rejects.toThrow('database unavailable');
    expect(dbService.getLoginAttempt).toHaveBeenCalledWith('email:person@example.test');
  });

  it('does not silently retain failed-login increments only in memory', async () => {
    const dbService = {
      getLoginAttempt: vi.fn().mockResolvedValue(null),
      upsertLoginAttempt: vi.fn().mockRejectedValue(new Error('write unavailable')),
      clearLoginAttempt: vi.fn(),
    };
    const auth = await loadProductionAuth(dbService);

    await expect(auth.recordFailedLogin('person@example.test', '203.0.113.10'))
      .rejects.toThrow('write unavailable');
    expect(dbService.upsertLoginAttempt).toHaveBeenCalledTimes(1);
  });

  it('does not silently ignore failed rate-limit cleanup writes', async () => {
    const expiredRecord = {
      id: 'rl-expired',
      key: 'email:person@example.test',
      type: 'EMAIL' as const,
      identifier: 'person@example.test',
      attempts: 1,
      firstAttemptAt: '2020-01-01T00:00:00.000Z',
      lockoutDurationMinutes: 0,
      updatedAt: '2020-01-01T00:00:00.000Z',
    };
    const dbService = {
      getLoginAttempt: vi.fn().mockResolvedValue(expiredRecord),
      upsertLoginAttempt: vi.fn(),
      clearLoginAttempt: vi.fn().mockRejectedValue(new Error('delete unavailable')),
    };
    const auth = await loadProductionAuth(dbService);

    await expect(auth.checkLoginRateLimit('person@example.test', '203.0.113.10'))
      .rejects.toThrow('delete unavailable');
    expect(dbService.clearLoginAttempt).toHaveBeenCalledWith('email:person@example.test');
  });
});
