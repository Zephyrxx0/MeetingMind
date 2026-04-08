import { describe, it, expect, vi, beforeEach } from 'vitest';
import { processRouter } from '../process.js';
import { Hono } from 'hono';

// Mock the db references
vi.mock('../../db/firestore.js', () => {
  return {
    jobsRef: {
      doc: vi.fn().mockReturnValue({
        set: vi.fn().mockResolvedValue(undefined),
        id: 'mock-job-id'
      }),
      add: vi.fn().mockResolvedValue({ id: 'mock-job-id' })
    },
    auditLogsRef: {
      doc: vi.fn().mockReturnValue({
        set: vi.fn().mockResolvedValue(undefined),
        id: 'mock-audit-id'
      }),
      add: vi.fn().mockResolvedValue({ id: 'mock-audit-id' })
    }
  };
});

import { jobsRef, auditLogsRef } from '../../db/firestore.js';

describe('POST /api/v1/process', () => {
  const app = new Hono();
  app.route('/process', processRouter);

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should return 400 if transcript is missing or invalid', async () => {
    const req = new Request('http://localhost/process', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    
    const res = await app.fetch(req);
    expect(res.status).toBe(400);
  });

  it('should create a job and return 201 Created with jobId', async () => {
    const transcript = 'Meeting transcript content...';
    const req = new Request('http://localhost/process', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ transcript }),
    });
    
    const res = await app.fetch(req);
    expect(res.status).toBe(201);
    
    const data = await res.json() as any;
    expect(data.jobId).toBe('mock-job-id');

    // Verify firestore calls
    expect(jobsRef.doc).toHaveBeenCalled();
    expect(auditLogsRef.add).toHaveBeenCalled();
  });
});
