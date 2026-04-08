import { Hono } from 'hono';
import { z } from 'zod';
import { agentsRef } from '../db/firestore.ts';
import { Agent } from '../db/schema.ts';

export const agentsRouter = new Hono();

// GET /api/agents/:agentId - Retrieve specific agent by ID
agentsRouter.get('/:agentId', async (c) => {
  try {
    const { agentId } = c.req.param();
    
    if (!agentId) {
      return c.json({ error: 'Agent ID is required' }, 400);
    }
    
    const agentDoc = await agentsRef.doc(agentId).get();
    
    if (!agentDoc.exists) {
      return c.json({ error: 'Agent not found' }, 404);
    }
    
    const agentData = agentDoc.data() as Agent;
    return c.json(agentData, 200);
  } catch (error) {
    console.error('Error retrieving agent:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// GET /api/jobs/:jobId/agents - Retrieve all agents for a specific job
agentsRouter.get('/:jobId/agents', async (c) => {
  try {
    const { jobId } = c.req.param();
    
    if (!jobId) {
      return c.json({ error: 'Job ID is required' }, 400);
    }
    
    const snapshot = await agentsRef.where('jobId', '==', jobId).get();
    const agents: Agent[] = [];
    
    snapshot.forEach((doc) => {
      const agentData = doc.data() as Agent;
      agents.push(agentData);
    });
    
    return c.json(agents, 200);
  } catch (error) {
    console.error('Error retrieving agents for job:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});