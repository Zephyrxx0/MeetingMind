import { generateObject } from 'ai';
import { google } from '@ai-sdk/google';
import { z } from 'zod';
import { BaseAgentHandler } from '../base.js';
import { AgentResult } from '../types.js';
import { Job } from '../../db/schema.js';
import { addTaskSchema } from '../../mcp/tools.js';

const taskExtractionSchema = z.object({
  tasks: z.array(addTaskSchema),
}).strict();

/**
 * TaskAgent extracts actionable tasks from a meeting transcript.
 */
export class TaskAgent extends BaseAgentHandler {
  type = 'task' as const;

  protected async run(job: Job, _agentId: string): Promise<AgentResult> {
    const transcript = job.transcript?.trim();

    if (!transcript) {
      return {
        success: true,
        data: [],
      };
    }

    const { object } = await generateObject({
      model: google('gemini-2.0-flash'),
      schema: taskExtractionSchema,
      system: [
        'You extract actionable tasks from meeting transcripts.',
        'Return only explicit action items and decisions that imply clear ownership/work.',
        'Each task must include a concise title; add notes when useful context is present.',
        'Due date must be ISO-8601 datetime only when clearly specified or inferable from direct date/time language.',
        'If no tasks are found, return {"tasks":[]}.',
      ].join(' '),
      prompt: transcript,
    });

    return {
      success: true,
      data: object.tasks,
    };
  }
}
