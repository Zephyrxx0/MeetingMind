import { describe, it, expect, vi } from 'vitest';
import { getMcpClient } from './client';

vi.mock('../auth/oauth', () => {
  return {
    getWorkspaceToken: vi.fn().mockResolvedValue('mock-token'),
  };
});

vi.mock('@modelcontextprotocol/sdk/client/index.js', () => {
  return {
    Client: class {
      connect = vi.fn().mockResolvedValue(undefined);
    },
  };
});

vi.mock('@modelcontextprotocol/sdk/client/stdio.js', () => {
  return {
    StdioClientTransport: class {},
  };
});

describe('MCP Client', () => {
  it('should initialize successfully', async () => {
    const client = await getMcpClient();
    expect(client.connect).toHaveBeenCalled();
  });
});