import { describe, expect, it, vi, beforeEach } from 'vitest';
import { addTaskSchema } from '../../../mcp/tools.js';
import { TaskAgent } from '../task.js';

const generateObjectMock = vi.fn();
const googleMock = vi.fn(() => 'mock-model');

vi.mock('ai', () => ({
  generateObject: (...args: unknown[]) => generateObjectMock(...args),
}));

vi.mock('@ai-sdk/google', () => ({
  google: (...args: unknown[]) => googleMock(...args),
}));

describe('TaskAgent', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('extracts action items matching addTaskSchema', async () => {
    const isoDue = '2026-04-10T17:00:00.000Z';

    generateObjectMock.mockResolvedValueOnce({
      object: {
        tasks: [
          {
            title: 'Prepare Q2 roadmap draft',
            notes: 'Include dependencies and owners',
            due: isoDue,
          },
        ],
      },
    });

    const handler = new TaskAgent();
    const result = await (handler as any).run(
      { transcript: 'Action item: Sarah will prepare the Q2 roadmap draft by Friday.' },
      'agent-task-1'
    );

    expect(result.success).toBe(true);
    expect(Array.isArray(result.data)).toBe(true);
    expect(result.data).toHaveLength(1);

    const parsed = addTaskSchema.parse((result.data as any[])[0]);
    expect(parsed.title).toBe('Prepare Q2 roadmap draft');
    expect(parsed.due).toBe(isoDue);
    expect(googleMock).toHaveBeenCalled();
    expect(generateObjectMock).toHaveBeenCalled();
  });
});
