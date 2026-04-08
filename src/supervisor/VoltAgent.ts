import { jobsRef, agentsRef, auditLogsRef } from '../db/firestore.js';
import { db } from '../config/firebase.js';
import { Transaction } from 'firebase-admin/firestore';
import { markPerf } from './perf.js';

let unsubscribe: (() => void) | null = null;

export function startVoltAgentSupervisor() {
  if (unsubscribe) {
    console.warn('VoltAgent supervisor is already running.');
    return;
  }

  console.log('⚡ Starting VoltAgent supervisor...');

  unsubscribe = jobsRef
    .where('status', '==', 'pending')
    .onSnapshot(
      async (snapshot) => {
        for (const change of snapshot.docChanges()) {
          if (change.type === 'added') {
            const jobDoc = change.doc;
            console.log(`[VoltAgent] Processing pending job: ${jobDoc.id}`);
            markPerf(jobDoc.id, 'job_detected');
            
            try {
              await db.runTransaction(async (transaction: Transaction) => {
                const freshJobSnap = await transaction.get(jobDoc.ref);
                if (!freshJobSnap.exists) return;
                
                const freshJob = freshJobSnap.data();
                if (freshJob?.status !== 'pending') return;
                
                // 1. Update Job
                transaction.update(jobDoc.ref, {
                  status: 'processing',
                  updatedAt: new Date()
                });
                markPerf(jobDoc.id, 'job_processing_started');
                
                // 2. Create Audit Log
                const logRef = auditLogsRef.doc();
                transaction.set(logRef, {
                  id: logRef.id,
                  jobId: jobDoc.id,
                  action: 'Job started',
                  timestamp: new Date(),
                  details: {
                    message: 'Supervisor transitioned job to processing and spawned sub-agents'
                  }
                });
                
                // 3. Create Sub-Agents
                const agentTypes = ['calendar', 'task', 'notes', 'comms'] as const;
                for (const type of agentTypes) {
                  const agentDocRef = agentsRef.doc();
                  transaction.set(agentDocRef, {
                    id: agentDocRef.id,
                    jobId: jobDoc.id,
                    type,
                    status: 'pending'
                  });
                }
                markPerf(jobDoc.id, 'agents_spawned');
              });
              
              console.log(`[VoltAgent] Job ${jobDoc.id} successfully transitioned to processing.`);
            } catch (error) {
              console.error(`[VoltAgent] Error processing job ${jobDoc.id}:`, error);
              
              // Optionally mark job as failed on error
              try {
                await db.runTransaction(async (transaction: Transaction) => {
                  const freshJobSnap = await transaction.get(jobDoc.ref);
                  if (freshJobSnap.exists && freshJobSnap.data()?.status === 'pending') {
                    transaction.update(jobDoc.ref, {
                      status: 'failed',
                      updatedAt: new Date()
                    });
                    
                    const logRef = auditLogsRef.doc();
                    transaction.set(logRef, {
                      id: logRef.id,
                      jobId: jobDoc.id,
                      action: 'Job failed',
                      timestamp: new Date(),
                      details: { error: error instanceof Error ? error.message : 'Unknown error' }
                    });
                  }
                });
                console.log(`[VoltAgent] Job ${jobDoc.id} marked as failed due to supervisor error.`);
              } catch (fallbackError) {
                console.error(`[VoltAgent] Failed to mark job ${jobDoc.id} as failed:`, fallbackError);
              }
            }
          }
        }
      },
      (error) => {
        console.error('[VoltAgent] Firestore listener dropped due to error:', error);
      }
    );
}

export function stopVoltAgentSupervisor() {
  if (unsubscribe) {
    unsubscribe();
    unsubscribe = null;
    console.log('🛑 Stopped VoltAgent supervisor.');
  }
}
