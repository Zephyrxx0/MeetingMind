import { generateObject } from 'ai';
import { google } from '@ai-sdk/google';
import { z } from 'zod';
import { BaseAgentHandler } from '../base.js';
import { AgentResult } from '../types.js';
import { Job } from '../../db/schema.js';
import { createEventSchema } from '../../mcp/tools.js';

const calendarExtractionSchema = z.object({
  events: z.array(createEventSchema),
}).strict();

/**
 * CalendarAgent extracts calendar events from a meeting transcript.
 */
export class CalendarAgent extends BaseAgentHandler {
  type = 'calendar' as const;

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
      schema: calendarExtractionSchema,
      system: [
        'You extract calendar events from meeting transcripts.',
        'Return ONLY events that are explicitly scheduled or clearly requested.',
        'Each event must contain summary, start, and end as ISO-8601 timestamps.',
        'Infer reasonable summary from context, and include attendees only when explicitly named with valid emails.',
        'If no events are found, return {"events":[]}.',
      ].join(' '),
      prompt: transcript,
    });

    return {
      success: true,
      data: object.events,
    };
  }
}
