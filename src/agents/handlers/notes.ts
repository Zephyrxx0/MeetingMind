import { generateObject } from 'ai';
import { google } from '@ai-sdk/google';
import { BaseAgentHandler } from '../base.js';
import { AgentResult } from '../types.js';
import { Job } from '../../db/schema.js';
import { createDocSchema } from '../../mcp/tools.js';

/**
 * NotesAgent generates structured meeting notes for Google Docs.
 */
export class NotesAgent extends BaseAgentHandler {
  type = 'notes' as const;

  protected async run(job: Job, _agentId: string): Promise<AgentResult> {
    const transcript = job.transcript?.trim();

    if (!transcript) {
      return {
        success: true,
        data: {
          title: 'Meeting Notes',
          content: 'No transcript content provided.',
        },
      };
    }

    const { object } = await generateObject({
      model: google('gemini-2.0-flash'),
      schema: createDocSchema,
      system: [
        'You are a professional meeting-notes assistant.',
        'Generate concise, well-structured meeting summary notes suitable for a Google Doc.',
        'Return a clear title and concise content that captures decisions, action items, and important context.',
        'Output must strictly follow the provided schema.',
      ].join(' '),
      prompt: transcript,
    });

    return {
      success: true,
      data: object,
    };
  }
}
