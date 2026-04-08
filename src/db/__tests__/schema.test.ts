import { describe, it, expect } from 'vitest';
import { ResolutionRecordSchema } from '../schema.js';

describe('ResolutionRecordSchema', () => {
  it('validates a correct resolution record', () => {
    const record = {
      id: 'res-1',
      jobId: 'job-1',
      conflictId: 'conf-1',
      agentType: 'calendar',
      resolutionAction: 'keep',
      resolvedBy: 'user-1',
      resolvedAt: new Date(),
    };
    expect(() => ResolutionRecordSchema.parse(record)).not.toThrow();
  });

  it('validates missing-info fields', () => {
    const record = {
      id: 'res-2',
      jobId: 'job-1',
      agentType: 'task',
      resolutionAction: 'assign_to_me',
      resolvedBy: 'user-1',
      resolvedAt: new Date(),
      missingField: 'owner',
      assignedValue: 'user-1',
      notes: 'I will take this',
    };
    expect(() => ResolutionRecordSchema.parse(record)).not.toThrow();
  });

  it('fails on invalid resolution action', () => {
    const record = {
      id: 'res-3',
      jobId: 'job-1',
      agentType: 'task',
      resolutionAction: 'invalid_action',
      resolvedBy: 'user-1',
      resolvedAt: new Date(),
    };
    expect(() => ResolutionRecordSchema.parse(record)).toThrow();
  });
});