import { Hono } from 'hono';
import { z } from 'zod';
import { agentsRef } from '../db/firestore.js';
import { Agent } from '../db/schema.js';
import { ConflictItem, MissingInfoItem } from './contracts.js';

export const conflictsRouter = new Hono();

// GET /api/v1/jobs/:jobId/conflicts - Retrieve aggregated conflicts and missing info for a job
conflictsRouter.get('/', async (c) => {
  try {
    const jobId = c.req.param('jobId');
    
    if (!jobId) {
      return c.json({ error: 'Job ID is required' }, 400);
    }
    
    const snapshot = await agentsRef.where('jobId', '==', jobId).get();
    const conflicts: ConflictItem[] = [];
    const missingInfo: MissingInfoItem[] = [];
    
    snapshot.forEach((doc) => {
      const agentData = doc.data() as Agent;
      
      if (agentData.result?.conflicts) {
        agentData.result.conflicts.forEach((conflict: any) => {
          conflicts.push({
            type: conflict.type || 'unknown',
            description: conflict.description,
            agentId: agentData.id,
            resolved: conflict.resolved || false
          });
        });
      }
      
      if (agentData.result?.missingInfo) {
        agentData.result.missingInfo.forEach((info: any) => {
          missingInfo.push({
            field: info.field || 'unknown',
            description: info.description,
            agentId: agentData.id,
            resolved: info.resolved || false
          });
        });
      }
    });
    
    return c.json({ conflicts, missingInfo }, 200);
  } catch (error) {
    console.error('Error retrieving conflicts:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});
