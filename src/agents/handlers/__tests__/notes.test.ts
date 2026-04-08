import { describe, expect, it, vi, beforeEach } from 'vitest';
import { createDocSchema } from '../../../mcp/tools.js';
import { NotesAgent } from '../notes.js';

const generateObjectMock = vi.fn();
const googleMock = vi.fn(() => 'mock-model');

vi.mock('ai', () => ({
  generateObject: (...args: unknown[]) => generateObjectMock(...args),
}));

vi.mock('@ai-sdk/google', () => ({
  google: (...args: unknown[]) => googleMock(...args),
}));

describe('NotesAgent', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('extracts meeting summary matching createDocSchema', async () => {
    generateObjectMock.mockResolvedValueOnce({
      object: {
        title: 'Weekly Product Sync Notes',
        content: 'Discussed roadmap priorities, launch blockers, and assigned follow-up owners.',
      },
    });

    const handler = new NotesAgent();
    const result = await (handler as any).run(
      {
        transcript:
          'In today\'s product sync, we reviewed roadmap priorities, discussed launch blockers, and assigned owners for follow-ups.',
      },
      'agent-notes-1'
    );

    expect(result.success).toBe(true);
    expect(result.data).toBeDefined();

    const parsed = createDocSchema.parse(result.data);
    expect(parsed.title).toBe('Weekly Product Sync Notes');
    expect(parsed.content).toContain('roadmap priorities');
    expect(googleMock).toHaveBeenCalled();
    expect(generateObjectMock).toHaveBeenCalled();
  });
});
