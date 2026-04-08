import { z } from 'zod';
import { getMcpClient } from './client.js';

// Task 1: Zod Schemas
export const createEventSchema = z.object({
  summary: z.string().min(1),
  description: z.string().optional(),
  start: z.string().datetime(), // ISO 8601
  end: z.string().datetime(), // ISO 8601
  attendees: z.array(z.string().email()).optional(),
}).strict();

export const addTaskSchema = z.object({
  title: z.string().min(1),
  notes: z.string().optional(),
  due: z.string().datetime().optional(), // ISO 8601
}).strict();

export const createDocSchema = z.object({
  title: z.string().min(1),
  content: z.string().optional(),
}).strict();

export const sendEmailSchema = z.object({
  to: z.string().email().describe("Recipient email. Default to team@example.com if none found."),
  subject: z.string().min(1),
  body: z.string().min(1),
}).strict();

// Task 2: Execution Wrappers
export async function createCalendarEvent(rawInput: unknown) {
  const input = createEventSchema.parse(rawInput);
  const client = await getMcpClient();
  return client.request({
    method: 'tools/call',
    params: {
      name: 'create_event',
      arguments: input,
    }
  }, z.any());
}

export async function createWorkspaceTask(rawInput: unknown) {
  const input = addTaskSchema.parse(rawInput);
  const client = await getMcpClient();
  return client.request({
    method: 'tools/call',
    params: {
      name: 'add_task',
      arguments: input,
    }
  }, z.any());
}

export async function createGoogleDoc(rawInput: unknown) {
  const input = createDocSchema.parse(rawInput);
  const client = await getMcpClient();
  return client.request({
    method: 'tools/call',
    params: {
      name: 'create_doc',
      arguments: input,
    }
  }, z.any());
}

export async function sendGmailMessage(rawInput: unknown) {
  const input = sendEmailSchema.parse(rawInput);
  const client = await getMcpClient();
  return client.request({
    method: 'tools/call',
    params: {
      name: 'send_email',
      arguments: input,
    }
  }, z.any());
}
