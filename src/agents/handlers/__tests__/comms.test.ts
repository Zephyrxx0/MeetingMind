import { describe, expect, it, vi, beforeEach } from 'vitest';
import { sendEmailSchema } from '../../../mcp/tools.js';
import { CommsAgent } from '../comms.js';

const generateObjectMock = vi.fn();
const googleMock = vi.fn(() => 'mock-model');

vi.mock('ai', () => ({
  generateObject: (...args: unknown[]) => generateObjectMock(...args),
}));

vi.mock('@ai-sdk/google', () => ({
  google: (...args: unknown[]) => googleMock(...args),
}));

describe('CommsAgent', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('drafts follow-up email matching sendEmailSchema', async () => {
    generateObjectMock.mockResolvedValueOnce({
      object: {
        to: 'stakeholder@example.com',
        subject: 'Follow-up: Product sync next steps',
        body: 'Thanks for today\'s discussion. Here is a recap of decisions and assigned action items.',
      },
    });

    const handler = new CommsAgent();
    const result = await (handler as any).run(
      {
        transcript:
          'Please send a follow-up to stakeholder@example.com with the decisions and next steps from the product sync.',
      },
      'agent-comms-1'
    );

    expect(result.success).toBe(true);
    expect(result.data).toBeDefined();

    const parsed = sendEmailSchema.parse(result.data);
    expect(parsed.to).toBe('stakeholder@example.com');
    expect(parsed.subject).toContain('Follow-up');
    expect(googleMock).toHaveBeenCalled();
    expect(generateObjectMock).toHaveBeenCalled();
  });
});
