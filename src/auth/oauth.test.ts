import { describe, it, expect, vi } from 'vitest';
import { getWorkspaceToken } from './oauth';

// Mock google-auth-library
vi.mock('google-auth-library', () => {
  return {
    OAuth2Client: class {
      setCredentials = vi.fn();
      getAccessToken = vi.fn().mockResolvedValue({ token: 'mock-access-token' });
    },
  };
});

describe('OAuth Utilities', () => {
  it('should get a workspace token using a refresh token', async () => {
    process.env.GOOGLE_CLIENT_ID = 'mock-client-id';
    process.env.GOOGLE_CLIENT_SECRET = 'mock-client-secret';
    process.env.GOOGLE_REFRESH_TOKEN = 'mock-refresh-token';

    const token = await getWorkspaceToken();
    expect(token).toBe('mock-access-token');
  });

  it('should throw if missing GOOGLE_REFRESH_TOKEN', async () => {
    process.env.GOOGLE_CLIENT_ID = 'mock-client-id';
    process.env.GOOGLE_CLIENT_SECRET = 'mock-client-secret';
    delete process.env.GOOGLE_REFRESH_TOKEN;

    await expect(getWorkspaceToken()).rejects.toThrow(/GOOGLE_REFRESH_TOKEN is missing/);
  });
});