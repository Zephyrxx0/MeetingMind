import { describe, expect, it, vi, beforeEach } from 'vitest';
import { createEventSchema } from '../../../mcp/tools.js';
import { CalendarAgent } from '../calendar.js';

const generateObjectMock = vi.fn();
const googleMock = vi.fn(() => 'mock-model');

vi.mock('ai', () => ({
  generateObject: (...args: unknown[]) => generateObjectMock(...args),
}));

vi.mock('@ai-sdk/google', () => ({
  google: (...args: unknown[]) => googleMock(...args),
}));

describe('CalendarAgent', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('extracts meeting events matching createEventSchema', async () => {
    const isoStart = '2026-04-08T10:00:00.000Z';
    const isoEnd = '2026-04-08T10:30:00.000Z';

    generateObjectMock.mockResolvedValueOnce({
      object: {
        events: [
          {
            summary: 'Project sync',
            description: 'Weekly project check-in',
            start: isoStart,
            end: isoEnd,
            attendees: ['alice@example.com'],
          },
        ],
      },
    });

    const handler = new CalendarAgent();
    const result = await (handler as any).run(
      { transcript: 'Let us schedule a project sync tomorrow at 10am for 30 minutes.' },
      'agent-1'
    );

    expect(result.success).toBe(true);
    expect(Array.isArray(result.data)).toBe(true);
    expect(result.data).toHaveLength(1);

    const parsed = createEventSchema.parse((result.data as any[])[0]);
    expect(parsed.summary).toBe('Project sync');
    expect(parsed.start).toBe(isoStart);
    expect(parsed.end).toBe(isoEnd);
    expect(googleMock).toHaveBeenCalled();
    expect(generateObjectMock).toHaveBeenCalled();
  });

  it('returns empty array when no events are found', async () => {
    generateObjectMock.mockResolvedValueOnce({
      object: {
        events: [],
      },
    });

    const handler = new CalendarAgent();
    const result = await (handler as any).run(
      { transcript: 'No scheduling changes discussed.' },
      'agent-2'
    );

    expect(result.success).toBe(true);
    expect(result.data).toEqual([]);
  });
});
