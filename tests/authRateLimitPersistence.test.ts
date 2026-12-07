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
      getLoginAttempt: vi.fn(),
      upsertLoginAttempt: vi.fn(),
      clearLoginAttempt: vi.fn(),
      recordLoginFailure: vi.fn().mockRejectedValue(new Error('write unavailable')),
    };
    const auth = await loadProductionAuth(dbService);

    await expect(auth.recordFailedLogin('person@example.test', '203.0.113.10'))
      .rejects.toThrow('write unavailable');
    expect(dbService.recordLoginFailure).toHaveBeenCalledTimes(1);
    expect(dbService.upsertLoginAttempt).not.toHaveBeenCalled();
  });

  it('uses atomic database increments for production login attempts', async () => {
    const dbService = {
      getLoginAttempt: vi.fn(),
      upsertLoginAttempt: vi.fn(),
      clearLoginAttempt: vi.fn(),
      recordLoginFailure: vi.fn().mockImplementation(async (
        key: string,
        type: 'EMAIL' | 'IP',
        identifier: string,
        _maxAttempts: number,
      ) => ({
        id: `rl-${type}`,
        key,
        type,
        identifier,
        attempts: 1,
        firstAttemptAt: new Date().toISOString(),
        lockedUntil: null,
        lockoutDurationMinutes: 0,
        updatedAt: new Date().toISOString(),
      })),
    };
    const auth = await loadProductionAuth(dbService);

    const result = await auth.recordFailedLogin('person@example.test', '203.0.113.10');

    expect(dbService.recordLoginFailure).toHaveBeenNthCalledWith(
      1, 'email:person@example.test', 'EMAIL', 'person@example.test', 5,
    );
    expect(dbService.recordLoginFailure).toHaveBeenNthCalledWith(
      2, 'ip:203.0.113.10', 'IP', '203.0.113.10', 20,
    );
    expect(dbService.getLoginAttempt).not.toHaveBeenCalled();
    expect(dbService.upsertLoginAttempt).not.toHaveBeenCalled();
    expect(result).toMatchObject({ attemptsLeft: 4, locked: false });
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
