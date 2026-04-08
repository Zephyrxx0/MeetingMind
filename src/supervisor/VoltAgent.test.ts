import { describe, it, expect, vi, beforeEach } from 'vitest';
import { startVoltAgentSupervisor, stopVoltAgentSupervisor } from './VoltAgent.js';
import { jobsRef } from '../db/firestore.js';
import { db } from '../config/firebase.js';

vi.mock('../db/firestore.js', () => ({
  jobsRef: {
    where: vi.fn().mockReturnThis(),
    onSnapshot: vi.fn(),
  },
  agentsRef: {
    doc: vi.fn().mockReturnValue({ id: 'mock-agent-id' }),
  },
  auditLogsRef: {
    doc: vi.fn().mockReturnValue({ id: 'mock-audit-id' }),
  },
}));

vi.mock('../config/firebase.js', () => ({
  db: {
    runTransaction: vi.fn(),
  },
}));

describe('VoltAgent', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should start listening for pending jobs', () => {
    const unsubscribe = vi.fn();
    vi.mocked(jobsRef.where).mockReturnValue({
      onSnapshot: vi.fn().mockReturnValue(unsubscribe)
    } as any);

    startVoltAgentSupervisor();

    expect(jobsRef.where).toHaveBeenCalledWith('status', '==', 'pending');
    
    stopVoltAgentSupervisor();
  });
});
