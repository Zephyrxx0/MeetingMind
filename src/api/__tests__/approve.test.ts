import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Hono } from 'hono';
import { approveRouter } from '../approve.js';
import * as firestore from '../../db/firestore.js';
import * as commit from '../../supervisor/commit.js';

vi.mock('../../db/firestore.js', () => ({
  resolutionsRef: {
    firestore: {
      batch: vi.fn(() => ({
        set: vi.fn(),
        commit: vi.fn().mockResolvedValue(true),
      }))
    },
    doc: vi.fn(() => ({ id: 'doc-1' }))
  }
}));

vi.mock('../../supervisor/commit.js', () => ({
  commitApprovedChanges: vi.fn().mockResolvedValue(true)
}));

const app = new Hono();
app.route('/api/v1/approve', approveRouter);

describe('POST /api/v1/approve', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('rejects invalid payload', async () => {
    const req = new Request('http://localhost/api/v1/approve', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jobId: 123 }) // Invalid jobId type
    });

    const res = await app.fetch(req);
    expect(res.status).toBe(400);
  });

  it('processes valid approval and persists resolutions before commit', async () => {
    const payload = {
      jobId: 'job-1',
      approved: true,
      resolvedBy: 'user-1',
      resolutions: [
        {
          agentType: 'task',
          resolutionAction: 'keep'
        }
      ]
    };

    const req = new Request('http://localhost/api/v1/approve', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const res = await app.fetch(req);
    expect(res.status).toBe(200);
    expect(firestore.resolutionsRef.firestore.batch).toHaveBeenCalled();
    expect(commit.commitApprovedChanges).toHaveBeenCalledWith('job-1', 'user-1');
  });
});