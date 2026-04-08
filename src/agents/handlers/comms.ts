import { generateObject } from 'ai';
import { google } from '@ai-sdk/google';
import { BaseAgentHandler } from '../base.js';
import { AgentResult } from '../types.js';
import { Job } from '../../db/schema.js';
import { sendEmailSchema } from '../../mcp/tools.js';

/**
 * CommsAgent drafts follow-up emails from meeting transcripts.
 */
export class CommsAgent extends BaseAgentHandler {
  type = 'comms' as const;

  protected async run(job: Job, _agentId: string): Promise<AgentResult> {
    const transcript = job.transcript?.trim();

    if (!transcript) {
      throw new Error('Transcript is required to draft follow-up communication');
    }

    const { object } = await generateObject({
      model: google('gemini-2.5-flash'),
      schema: sendEmailSchema,
      system: [
        'You are a professional communications assistant drafting post-meeting follow-up emails.',
        'Generate a concise, polite follow-up with a clear subject and actionable recap.',
        'If no specific email address is mentioned in the transcript, MUST use "team@example.com" as the recipient.',
        'Ensure output strictly matches the provided schema and contains a valid email address.',
      ].join(' '),
      prompt: transcript,
    });

    return {
      success: true,
      data: object,
    };
  }
}
