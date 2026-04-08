import { Hono } from 'hono';
import { z } from 'zod';
import { jobsRef } from '../db/firestore.ts';
import { Job } from '../db/schema.ts';

export const jobsRouter = new Hono();

// GET /api/jobs/:jobId - Retrieve specific job by ID
jobsRouter.get('/:jobId', async (c) => {
  try {
    const { jobId } = c.req.param();
    
    if (!jobId) {
      return c.json({ error: 'Job ID is required' }, 400);
    }
    
    const jobDoc = await jobsRef.doc(jobId).get();
    
    if (!jobDoc.exists) {
      return c.json({ error: 'Job not found' }, 404);
    }
    
    const jobData = jobDoc.data() as Job;
    return c.json(jobData, 200);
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