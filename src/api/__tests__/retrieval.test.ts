import { describe, it, expect, vi, beforeEach } from 'vitest';
import { jobsRouter } from '../jobs.ts';
import { agentsRouter } from '../agents.ts';
import { conflictsRouter } from '../conflicts.ts';
import { Hono } from 'hono';

// Mock the db references
vi.mock('../../db/firestore.ts', () => {
  const mockGet = vi.fn();
  const mockWhereGet = vi.fn();
  
  return {
    jobsRef: {
      doc: vi.fn().mockReturnValue({
        get: mockGet
      }),
      orderBy: vi.fn().mockReturnValue({
        limit: vi.fn().mockReturnValue({
          get: vi.fn().mockResolvedValue({
            forEach: (cb: any) => {
              cb({ data: () => ({ id: 'job-1', status: 'pending' }) });
            }
          }),
          where: vi.fn().mockReturnValue({
            get: vi.fn().mockResolvedValue({
              forEach: (cb: any) => {
                cb({ data: () => ({ id: 'job-filtered', status: 'completed' }) });
              }
            })
          })
        })
      })
    },
    agentsRef: {
      doc: vi.fn().mockReturnValue({
        get: mockGet
      }),
      where: vi.fn().mockReturnValue({
        get: mockWhereGet
      })
    }
  };
});

import { jobsRef, agentsRef } from '../../db/firestore.ts';

describe('Retrieval APIs', () => {
  const app = new Hono();
  app.route('/api/jobs', jobsRouter);
  app.route('/api/agents', agentsRouter);
  app.route('/api/jobs/:jobId/conflicts', conflictsRouter);

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Jobs API', () => {
    it('GET /api/jobs/:jobId should return 200 and job data if found', async () => {
      const mockJob = { id: 'job-123', status: 'processing' };
      (jobsRef.doc('job-123').get as any).mockResolvedValueOnce({
        exists: true,
        data: () => mockJob
      });
      (agentsRef.where('jobId', '==', 'job-123').get as any).mockResolvedValueOnce({
        forEach: (cb: any) => {}
      });

      const res = await app.fetch(new Request('http://localhost/api/jobs/job-123'));
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data).toHaveProperty('job');
      expect(data.job).toEqual(mockJob);
    });

    it('GET /api/jobs/:jobId should return 404 if not found', async () => {
      (jobsRef.doc('non-existent').get as any).mockResolvedValueOnce({
        exists: false
      });

      const res = await app.fetch(new Request('http://localhost/api/jobs/non-existent'));
      expect(res.status).toBe(404);
    });

    it('GET /api/jobs should return a list of jobs', async () => {
      const res = await app.fetch(new Request('http://localhost/api/jobs'));
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(Array.isArray(data)).toBe(true);
      expect(data[0].id).toBe('job-1');
    });
  });

  describe('Agents API', () => {
    it('GET /api/agents/:agentId should return 200 and agent data if found', async () => {
      const mockAgent = { id: 'agent-123', type: 'calendar' };
      (agentsRef.doc('agent-123').get as any).mockResolvedValueOnce({
        exists: true,
        data: () => mockAgent
      });

      const res = await app.fetch(new Request('http://localhost/api/agents/agent-123'));
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data).toEqual(mockAgent);
    });

    it('GET /api/jobs/:jobId/agents should return agents for a job', async () => {
      const mockAgents = [
        { id: 'agent-1', jobId: 'job-123' },
        { id: 'agent-2', jobId: 'job-123' }
      ];
      
      (agentsRef.where('jobId', '==', 'job-123').get as any).mockResolvedValueOnce({
        forEach: (cb: any) => {
          mockAgents.forEach(agent => cb({ data: () => agent }));
        }
      });

      const res = await app.fetch(new Request('http://localhost/api/jobs/job-123/agents'));
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data).toHaveLength(2);
      expect(data[0].id).toBe('agent-1');
    });
  });

  describe('Conflicts API', () => {
    it('GET /api/jobs/:jobId/conflicts should return 200 and conflicts data', async () => {
      const mockAgents = [
        { 
          id: 'agent-1', 
          jobId: 'job-123',
          result: {
            conflicts: [{ type: 'time', description: 'desc' }],
            missingInfo: [{ field: 'name', description: 'desc2' }]
          }
        }
      ];
      
      (agentsRef.where('jobId', '==', 'job-123').get as any).mockResolvedValueOnce({
        forEach: (cb: any) => {
          mockAgents.forEach(agent => cb({ data: () => agent }));
        }
      });

      const res = await app.fetch(new Request('http://localhost/api/jobs/job-123/conflicts'));
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data).toHaveProperty('conflicts');
      expect(data).toHaveProperty('missingInfo');
      expect(data.conflicts).toHaveLength(1);
      expect(data.missingInfo).toHaveLength(1);
    });
  });
});
