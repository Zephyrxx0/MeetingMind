import { z } from 'zod';
import { JobSchema, AgentSchema } from '../db/schema.js';

export const ConflictItemSchema = z.object({
  type: z.string(),
  description: z.string(),
  agentId: z.string().optional(),
  resolved: z.boolean().default(false),
});

export const MissingInfoItemSchema = z.object({
  field: z.string(),
  description: z.string(),
  agentId: z.string().optional(),
  resolved: z.boolean().default(false),
});

export const DashboardJobViewSchema = z.object({
  job: JobSchema,
  agents: z.array(AgentSchema),
  conflicts: z.array(ConflictItemSchema),
  missingInfo: z.array(MissingInfoItemSchema),
  approval: z.object({
    status: z.enum(['pending', 'approved', 'rejected', 'partial']),
    reviewedBy: z.string().optional(),
    reviewedAt: z.string().optional(),
  }).optional()
});

export type ConflictItem = z.infer<typeof ConflictItemSchema>;
export type MissingInfoItem = z.infer<typeof MissingInfoItemSchema>;
export type DashboardJobView = z.infer<typeof DashboardJobViewSchema>;
