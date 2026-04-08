import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Hono } from 'hono';
import { processRouter } from '../api/process.js';
import { jobsRouter } from '../api/jobs.js';
import { agentsRouter } from '../api/agents.js';
import { conflictsRouter } from '../api/conflicts.js';

vi.mock('../db/firestore.js', () => {
  const jobs = new Map<string, any>();
  const agents = new Map<string, any>();

  const jobsRef = {
    doc: vi.fn((id?: string) => {
      const jobId = id ?? 'job-red-phase';
      return {
        id: jobId,
        ref: { id: jobId },
        set: vi.fn(async (payload: any) => {
          jobs.set(jobId, payload);
        }),
        get: vi.fn(async () => ({
          exists: jobs.has(jobId),
          data: () => jobs.get(jobId),
        })),
      };
    }),
  };

  const agentsRef = {
    doc: vi.fn((id?: string) => ({ id: id ?? `agent-${agents.size + 1}` })),
    where: vi.fn((_field: string, _op: string, value: string) => ({
      get: vi.fn(async () => {
        const rows = [...agents.values()].filter((agent) => agent.jobId === value);
        return {
          forEach: (cb: (doc: { data: () => any }) => void) => {
            rows.forEach((row) => cb({ data: () => row }));
          },
        };
      }),
    })),
  };

  const auditLogsRef = {
    doc: vi.fn(() => ({ id: `audit-${Date.now()}` })),
    add: vi.fn(async () => ({ id: `audit-${Date.now()}` })),
  };

  return { jobsRef, agentsRef, auditLogsRef };
});

describe('process lifecycle e2e', () => {
  const app = new Hono();
  app.route('/api/v1/process', processRouter);
  app.route('/api/v1/jobs', jobsRouter);
  app.route('/api/v1/agents', agentsRouter);
  app.route('/api/v1/jobs/:jobId/conflicts', conflictsRouter);

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('RED: whitespace transcript should fail with 422 (intentional)', async () => {
    const response = await app.fetch(
      new Request('http://localhost/api/v1/process', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transcript: '   \n\t  ' }),
      }),
    );

    expect(response.status).toBe(422);
  });
});
