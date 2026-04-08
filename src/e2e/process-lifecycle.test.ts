import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Hono } from 'hono';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { processRouter } from '../api/process.js';
import { jobsRouter } from '../api/jobs.js';
import { agentsRouter } from '../api/agents.js';
import { conflictsRouter } from '../api/conflicts.js';
import { DashboardJobShape, ProcessResponseShape } from './fixtures/expected-shapes.js';

const mockState = vi.hoisted(() => ({
  jobs: new Map<string, any>(),
  agents: new Map<string, any>(),
  jobCounter: 0,
}));

const fixturesDir = path.resolve(process.cwd(), 'src/e2e/fixtures');

async function loadFixture(name: string): Promise<string> {
  return readFile(path.join(fixturesDir, name), 'utf8');
}

vi.mock('../db/firestore.js', () => {
  const jobsRef = {
    doc: vi.fn((id?: string) => {
      const jobId = id ?? `job-${++mockState.jobCounter}`;
      return {
        id: jobId,
        ref: { id: jobId },
        set: vi.fn(async (payload: any) => {
          mockState.jobs.set(jobId, payload);
        }),
        get: vi.fn(async () => ({
          exists: mockState.jobs.has(jobId),
          data: () => mockState.jobs.get(jobId),
        })),
      };
    }),
    orderBy: vi.fn(() => ({
      limit: vi.fn(() => ({
        where: vi.fn((_field: string, _op: string, value: string) => ({
          get: vi.fn(async () => ({
            forEach: (cb: (doc: { data: () => any }) => void) => {
              [...mockState.jobs.values()]
                .filter((job) => job.status === value)
                .forEach((job) => cb({ data: () => job }));
            },
          })),
        })),
        get: vi.fn(async () => ({
          forEach: (cb: (doc: { data: () => any }) => void) => {
            [...mockState.jobs.values()].forEach((job) => cb({ data: () => job }));
          },
        })),
      })),
    })),
  };

  const agentsRef = {
    doc: vi.fn((id?: string) => ({ id: id ?? `agent-${mockState.agents.size + 1}` })),
    where: vi.fn((_field: string, _op: string, value: string) => ({
      get: vi.fn(async () => {
        const rows = [...mockState.agents.values()].filter((agent) => agent.jobId === value);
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
    mockState.jobs.clear();
    mockState.agents.clear();
    mockState.jobCounter = 0;
  });

  it('valid short transcript POST returns 201 and { jobId }', async () => {
    const transcript = await loadFixture('transcript-short.txt');
    const response = await app.fetch(
      new Request('http://localhost/api/v1/process', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transcript }),
      }),
    );

    const body = (await response.json()) as Record<string, unknown>;

    expect(response.status).toBe(201);
    expect(typeof body.jobId).toBe('string');
    expect(Object.keys(ProcessResponseShape)).toEqual(['jobId']);
  });

  it('standard transcript can be retrieved with dashboard-compatible shape', async () => {
    const transcript = await loadFixture('transcript-standard.txt');

    const processResponse = await app.fetch(
      new Request('http://localhost/api/v1/process', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transcript }),
      }),
    );

    expect(processResponse.status).toBe(201);
    const processBody = (await processResponse.json()) as { jobId: string };

    const retrievalResponse = await app.fetch(
      new Request(`http://localhost/api/v1/jobs/${processBody.jobId}`),
    );

    expect(retrievalResponse.status).toBe(200);

    const retrievalBody = (await retrievalResponse.json()) as Record<string, unknown>;
    for (const requiredKey of Object.keys(DashboardJobShape)) {
      expect(retrievalBody).toHaveProperty(requiredKey);
    }
  });

  it('whitespace transcript returns 400', async () => {
    const response = await app.fetch(
      new Request('http://localhost/api/v1/process', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transcript: '   \n\t  ' }),
      }),
    );

    expect(response.status).toBe(400);
  });
});
