import { describe, it, expect, vi } from 'vitest';
import { createCalendarEvent, sendGmailMessage } from './tools';

vi.mock('./client', () => {
  return {
    getMcpClient: vi.fn().mockResolvedValue({
      request: vi.fn().mockResolvedValue({ status: 'success' }),
    }),
  };
});

describe('MCP Tools', () => {
  it('should validate inputs and execute createCalendarEvent', async () => {
    const { getMcpClient } = await import('./client');
    const client = await getMcpClient();
    
    const result = await createCalendarEvent({
      summary: 'Test Event',
      start: '2026-04-08T10:00:00Z',
      end: '2026-04-08T11:00:00Z',
    });
    
    expect(result).toEqual({ status: 'success' });
    expect(client.request).toHaveBeenCalledWith(
      expect.objectContaining({
        method: 'tools/call',
        params: {
          name: 'create_event',
          arguments: {
            summary: 'Test Event',
            start: '2026-04-08T10:00:00Z',
            end: '2026-04-08T11:00:00Z',
          },
        },
      }),
      expect.any(Object)
    );
  });

  it('should fail validation on invalid input', async () => {
    await expect(
      createCalendarEvent({
        summary: 'Test',
      })
    ).rejects.toThrow();
  });

  it('should validate inputs and execute sendGmailMessage', async () => {
    const { getMcpClient } = await import('./client');
    const client = await getMcpClient();
    
    const result = await sendGmailMessage({
      to: 'test@example.com',
      subject: 'Hello',
      body: 'World',
    });
    
    expect(result).toEqual({ status: 'success' });
    expect(client.request).toHaveBeenCalledWith(
      expect.objectContaining({
        method: 'tools/call',
        params: {
          name: 'send_email',
          arguments: {
            to: 'test@example.com',
            subject: 'Hello',
            body: 'World',
          },
        },
      }),
      expect.any(Object)
    );
  });
});