import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Hono } from 'hono';
import { jobsRouter } from '../jobs.js';

vi.mock('../../db/firestore.js', () => {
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
              cb({ data: () => ({ id: 'job-1', status: 'pending', createdAt: new Date(), updatedAt: new Date(), transcript: '' }) });
            }
          }),
          where: vi.fn().mockReturnValue({
            get: vi.fn().mockResolvedValue({
              forEach: (cb: any) => {
                cb({ data: () => ({ id: 'job-filtered', status: 'completed', createdAt: new Date(), updatedAt: new Date(), transcript: '' }) });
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

import { jobsRef, agentsRef } from '../../db/firestore.js';

describe('Jobs API', () => {
  const app = new Hono();
  app.route('/api/jobs', jobsRouter);

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('GET /api/jobs/:jobId returns full dashboard view', async () => {
    const mockJob = { id: 'job-123', status: 'completed', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), transcript: 'text' };
    const mockAgents = [
      { id: 'agent-1', jobId: 'job-123', type: 'calendar', status: 'complete' }
    ];

    (jobsRef.doc('job-123').get as any).mockResolvedValueOnce({
      exists: true,
      data: () => mockJob
    });

    (agentsRef.where('jobId', '==', 'job-123').get as any).mockResolvedValueOnce({
      forEach: (cb: any) => {
        mockAgents.forEach(agent => cb({ data: () => agent }));
      }
    });

    const res = await app.fetch(new Request('http://localhost/api/jobs/job-123'));
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data).toHaveProperty('job');
    expect(data).toHaveProperty('agents');
    expect(data).toHaveProperty('conflicts');
    expect(data).toHaveProperty('missingInfo');
    expect(data.job.id).toBe('job-123');
    expect(data.agents.length).toBe(1);
  });

  it('GET /api/jobs/:jobId should return 404 if not found', async () => {
    (jobsRef.doc('non-existent').get as any).mockResolvedValueOnce({
      exists: false
    });

    const res = await app.fetch(new Request('http://localhost/api/jobs/non-existent'));
    expect(res.status).toBe(404);
  });
});
