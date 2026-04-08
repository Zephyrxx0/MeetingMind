import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { getWorkspaceToken } from '../auth/oauth.js';
import path from 'path';

export async function getMcpClient(): Promise<Client> {
  const token = await getWorkspaceToken();
  
  // Note: targeting an MCP server via npx and standard IO
  const transport = new StdioClientTransport({
    command: 'npx',
    args: ['-y', '@alanxchen/google-workspace-mcp'],
    env: {
      ...process.env,
      GOOGLE_ACCESS_TOKEN: token, // passing token to the server
    }
  });

  const client = new Client(
    {
      name: 'MeetingMind-Client',
      version: '1.0.0',
    },
    {
      capabilities: {},
    }
  );

  await client.connect(transport);
  return client;
}
