import { Hono } from 'hono';
import { agentsRef } from '../db/firestore.js';
import { Agent } from '../db/schema.js';

export const agentsRouter = new Hono();

// GET /api/v1/agents/:agentId - Retrieve specific agent by ID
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