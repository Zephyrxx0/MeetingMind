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
      return {
        success: true,
        data: {
          to: 'noreply@example.com',
          subject: 'Meeting follow-up',
          body: 'No transcript content provided to draft a follow-up message.',
        },
      };
    }

    const { object } = await generateObject({
      model: google('gemini-2.0-flash'),
      schema: sendEmailSchema,
      system: [
        'You are a professional communications assistant drafting post-meeting follow-up emails.',
        'Generate a concise, polite follow-up with a clear subject and actionable recap.',
        'Use an appropriate recipient email if explicitly present in the transcript.',
        'Ensure output strictly matches the provided schema.',
      ].join(' '),
      prompt: transcript,
    });

    return {
      success: true,
      data: object,
    };
  }
}
