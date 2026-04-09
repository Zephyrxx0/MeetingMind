import { Hono } from 'hono';
import { jobsRef, agentsRef, auditLogsRef } from '../db/firestore.js';
import { Job, Agent } from '../db/schema.js';

export const jobsRouter = new Hono();

// GET /api/v1/jobs/:jobId/agents - Retrieve all agents for a specific job
jobsRouter.get('/:jobId/agents', async (c) => {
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

// GET /api/jobs/:jobId - Retrieve specific job by ID (Dashboard View)
jobsRouter.get('/:jobId', async (c) => {
  try {
    const { jobId } = c.req.param();
    
    if (!jobId) {
      return c.json({ error: 'Job ID is required' }, 400);
    }
    
    // Fetch job
    const jobDoc = await jobsRef.doc(jobId).get();
    
    if (!jobDoc.exists) {
      return c.json({ error: 'Job not found' }, 404);
    }
    
    const jobData = jobDoc.data() as Job;
    
    // Fetch agents for this job
    const agentsSnapshot = await agentsRef.where('jobId', '==', jobId).get();
    const agents: Agent[] = [];
    const conflicts: any[] = [];
    const missingInfo: any[] = [];
    
    agentsSnapshot.forEach((doc) => {
      const agentData = doc.data() as Agent;
      agents.push(agentData);
      
      // Extract conflicts and missing info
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

    const logsSnapshot = await auditLogsRef.where('jobId', '==', jobId).get();
    const auditLogs: any[] = [];
    logsSnapshot.forEach((doc) => {
      auditLogs.push(doc.data());
    });
    
    // Sort in memory to avoid Firestore Composite Index requirements
    auditLogs.sort((a, b) => {
      const timeA = a.timestamp instanceof Date ? a.timestamp.getTime() : new Date(a.timestamp).getTime();
      const timeB = b.timestamp instanceof Date ? b.timestamp.getTime() : new Date(b.timestamp).getTime();
      return timeA - timeB;
    });
    
    // Construct the dashboard view
    const dashboardView = {
      job: jobData,
      agents,
      conflicts,
      missingInfo,
      approval: jobData.approval,
      logs: auditLogs
    };
    
    return c.json(dashboardView, 200);
  } catch (error) {
    console.error('Error retrieving job:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// GET /api/jobs - Retrieve list of jobs with optional filtering
jobsRouter.get('/', async (c) => {
  try {
    const statusFilter = c.req.query('status');
    let query = jobsRef.orderBy('createdAt', 'desc').limit(50);
    
    if (statusFilter) {
      query = query.where('status', '==', statusFilter);
    }
    
    const snapshot = await query.get();
    const jobs: Job[] = [];
    
    snapshot.forEach((doc) => {
      const jobData = doc.data() as Job;
      jobs.push(jobData);
    });
    
    return c.json(jobs, 200);
  } catch (error) {
    console.error('Error retrieving jobs list:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});
