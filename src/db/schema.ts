import { z } from 'zod';

export const JobSchema = z.object({
  id: z.string(),
  transcript: z.string(),
  status: z.enum(['pending', 'processing', 'completed', 'failed']),
  createdAt: z.date(),
  updatedAt: z.date(),
  metadata: z.record(z.string(), z.unknown()).optional(),
});

export type Job = z.infer<typeof JobSchema>;

export const AgentSchema = z.object({
  id: z.string(),
  jobId: z.string(),
  type: z.enum(['calendar', 'task', 'notes', 'comms']),
  status: z.enum(['pending', 'running', 'complete', 'failed']),
  result: z.any().optional(),
  error: z.string().optional(),
});

export type Agent = z.infer<typeof AgentSchema>;

export const AuditLogSchema = z.object({
  id: z.string(),
  jobId: z.string(),
  agentId: z.string().optional(),
  action: z.string(),
  timestamp: z.date(),
  details: z.record(z.string(), z.unknown()).optional(),
});

export type AuditLog = z.infer<typeof AuditLogSchema>;
