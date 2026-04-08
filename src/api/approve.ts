import { Hono } from 'hono';
import { z } from 'zod';
import { resolutionsRef } from '../db/firestore.js';
import { ResolutionActionSchema } from '../db/schema.js';
import { commitApprovedChanges } from '../supervisor/commit.js';

export const approveRouter = new Hono();

const ResolutionPayloadSchema = z.object({
  conflictId: z.string().optional(),
  agentType: z.string(),
  resolutionAction: ResolutionActionSchema,
  notes: z.string().optional(),
  missingField: z.string().optional(),
  assignedValue: z.string().optional(),
});

const ApprovePayloadSchema = z.object({
  jobId: z.string(),
  approved: z.boolean(),
  resolvedBy: z.string(),
  resolutions: z.array(ResolutionPayloadSchema).optional(),
});

approveRouter.post('/', async (c) => {
  try {
    const body = await c.req.json();
    const payload = ApprovePayloadSchema.parse(body);
    
    if (payload.resolutions && payload.resolutions.length > 0) {
      const batch = resolutionsRef.firestore.batch();
      for (const resItem of payload.resolutions) {
        const docRef = resolutionsRef.doc();
        batch.set(docRef, {
          id: docRef.id,
          jobId: payload.jobId,
          conflictId: resItem.conflictId,
          agentType: resItem.agentType,
          resolutionAction: resItem.resolutionAction,
          resolvedBy: payload.resolvedBy,
          resolvedAt: new Date(),
          notes: resItem.notes,
          missingField: resItem.missingField,
          assignedValue: resItem.assignedValue,
        });
      }
      await batch.commit();
    }

    if (payload.approved) {
      await commitApprovedChanges(payload.jobId, payload.resolvedBy);
    }
    
    return c.json({ success: true }, 200);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return c.json({ error: 'Validation Error', details: error.issues }, 400);
    } else {
      return c.json({ error: 'Internal Server Error' }, 500);
    }
  }
});