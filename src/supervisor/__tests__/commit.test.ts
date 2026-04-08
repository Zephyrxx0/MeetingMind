import { describe, it, expect, vi, beforeEach } from 'vitest';
import { commitApprovedChanges } from '../commit.js';
import * as firestore from '../../db/firestore.js';

vi.mock('../../db/firestore.js', () => {
  return {
    resolutionsRef: {
      where: vi.fn(() => ({
        get: vi.fn().mockResolvedValue({
          docs: [
            { data: () => ({ resolutionAction: 'skip', agentType: 'task', missingField: 'owner' }) },
            { data: () => ({ resolutionAction: 'assign_to_me', agentType: 'task', missingField: 'owner' }) },
            { data: () => ({ resolutionAction: 'leave_unassigned', agentType: 'task', missingField: 'owner' }) },
            { data: () => ({ resolutionAction: 'keep', agentType: 'task' }) },
          ]
        })
      }))
    },
    auditLogsRef: {
      firestore: {
        batch: vi.fn(() => ({
          set: vi.fn(),
          commit: vi.fn().mockResolvedValue(true)
        }))
      },
      doc: vi.fn(() => ({ id: 'log-1' }))
    }
  };
});

describe('commitApprovedChanges', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('processes resolutions and skips "skip" actions', async () => {
    const dispatched = await commitApprovedChanges('job-1', 'user-1');
    expect(dispatched).toEqual(['task', 'task', 'task']); // assign_to_me, leave_unassigned, keep (skipped is omitted)
    expect(firestore.auditLogsRef.firestore.batch).toHaveBeenCalled();
  });
});