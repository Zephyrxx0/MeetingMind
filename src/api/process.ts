import { Hono } from 'hono';
import { z } from 'zod';
import { jobsRef, auditLogsRef } from '../db/firestore.js';
import { Job, AuditLog } from '../db/schema.js';

export const processRouter = new Hono();

const ProcessRequestSchema = z.object({
  transcript: z.string().refine((value) => value.trim().length > 0, {
    message: 'Transcript cannot be empty',
  }),
});

processRouter.post('/', async (c) => {
  try {
    const body = await c.req.json();
    const result = ProcessRequestSchema.safeParse(body);
    
    if (!result.success) {
      return c.json({ error: 'Invalid request data', details: result.error.format() }, 400);
    }
    
    const { transcript } = result.data;
    
    // Create new job
    const newJobRef = jobsRef.doc();
    const jobId = newJobRef.id;
    const now = new Date();
    
    const newJob: Job = {
      id: jobId,
      transcript,
      status: 'pending',
      createdAt: now,
      updatedAt: now,
    };
    
    await newJobRef.set(newJob);
    
    // Create audit log entry
    const newAuditLog: AuditLog = {
      id: auditLogsRef.doc().id,
      jobId,
      action: 'job_created',
      timestamp: now,
    };
    
    await auditLogsRef.add(newAuditLog);
    
    return c.json({ jobId }, 201);
  } catch (error) {
    console.error('Error processing request:', error);
    if (error instanceof SyntaxError) {
      return c.json({ error: 'Invalid JSON payload' }, 400);
    }
    return c.json({ error: 'Internal server error' }, 500);
  }
});
