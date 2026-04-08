import { agentsRef } from '../db/firestore.js';
import { db } from '../config/firebase.js';
import { AgentHandler } from './types.js';
import { Agent } from '../db/schema.js';
import { Transaction } from 'firebase-admin/firestore';
import { CalendarAgent } from './handlers/calendar.js';
import { TaskAgent } from './handlers/task.js';
import { NotesAgent } from './handlers/notes.js';
import { CommsAgent } from './handlers/comms.js';
import { markPerf } from '../supervisor/perf.js';

/**
 * Agent Worker: Listens for pending agents in Firestore and routes them to the appropriate handler.
 * 
 * This worker:
 * 1. Watches the 'agents' collection for documents with status 'pending'
 * 2. Uses Firestore transactions to prevent double-processing
 * 3. Routes agents to their appropriate handler based on 'type'
 * 4. Handles concurrency safely with transaction-based claim mechanism
 */

// Registry of agent handlers
const handlers = new Map<Agent['type'], AgentHandler>();

// Register built-in handlers for supported agent types in this phase.
registerAgentHandler(new CalendarAgent());
registerAgentHandler(new TaskAgent());
registerAgentHandler(new NotesAgent());
registerAgentHandler(new CommsAgent());

/**
 * Register an agent handler for a specific agent type.
 */
export function registerAgentHandler(handler: AgentHandler): void {
  handlers.set(handler.type, handler);
  console.log(`[AgentWorker] Registered handler for ${handler.type} agents`);
}

let unsubscribe: (() => void) | null = null;

// Simple queue to stagger agent execution and avoid hitting Gemini Free Tier rate limits
const queue: { agentDoc: any; agentData: Agent }[] = [];
let isProcessingQueue = false;

async function processQueue() {
  if (isProcessingQueue) return;
  isProcessingQueue = true;

  while (queue.length > 0) {
    const { agentDoc, agentData } = queue.shift()!;

    // Claim the agent using a transaction to prevent double-processing
    const claimed = await claimAgent(agentDoc.id);

    if (claimed) {
      markPerf(agentData.jobId, 'agent_claimed');
      // Route to appropriate handler
      const handler = handlers.get(agentData.type);

      if (handler) {
        console.log(`[AgentWorker] Dispatching ${agentData.type} agent ${agentDoc.id} to handler`);
        markPerf(agentData.jobId, 'agent_handler_dispatched');

        try {
          // Await execution to enforce staggering
          await handler.execute(agentDoc.id, agentData.jobId);
        } catch (error) {
          console.error(`[AgentWorker] Handler execution failed for agent ${agentDoc.id}:`, error);
        }
      } else {
        console.error(`[AgentWorker] No handler registered for agent type: ${agentData.type}`);

        // Mark agent as failed since we can't process it
        await markAgentAsFailed(
          agentDoc.id,
          agentData.jobId,
          `No handler registered for agent type: ${agentData.type}`
        );
      }
    } else {
      console.log(`[AgentWorker] Agent ${agentDoc.id} already claimed by another worker`);
    }

    // Wait 12 seconds before processing the next agent (Max 5 requests/minute for safe testing)
    console.log(`[AgentWorker] Pausing for 12 seconds to respect testing rate limits (max 5/min)...`);
    await new Promise((resolve) => setTimeout(resolve, 12000));
  }

  isProcessingQueue = false;
}

/**
 * Start the agent worker listener.
 * Watches for pending agents and dispatches them to registered handlers.
 */
export function startAgentWorker(): void {
  if (unsubscribe) {
    console.warn('[AgentWorker] Agent worker is already running.');
    return;
  }

  console.log('🤖 Starting Agent Worker...');

  unsubscribe = agentsRef
    .where('status', '==', 'pending')
    .onSnapshot(
      async (snapshot) => {
        for (const change of snapshot.docChanges()) {
          if (change.type === 'added') {
            const agentDoc = change.doc;
            const agentData = agentDoc.data() as Agent;

            console.log(`[AgentWorker] Detected pending agent: ${agentDoc.id} (type: ${agentData.type})`);
            
            // Add to processing queue to avoid Gemini free-tier rate limits (15 RPM)
            queue.push({ agentDoc, agentData });
            processQueue().catch(console.error);
          }
        }
      },
      (error) => {
        console.error('[AgentWorker] Firestore listener dropped due to error:', error);
      }
    );
}

/**
 * Stop the agent worker listener.
 */
export function stopAgentWorker(): void {
  if (unsubscribe) {
    unsubscribe();
    unsubscribe = null;
    console.log('🛑 Stopped Agent Worker.');
  }
}

/**
 * Claim an agent using a Firestore transaction to prevent double-processing.
 * Returns true if the agent was successfully claimed, false otherwise.
 */
async function claimAgent(agentId: string): Promise<boolean> {
  try {
    let claimed = false;

    await db.runTransaction(async (transaction: Transaction) => {
      const agentRef = agentsRef.doc(agentId);
      const agentSnap = await transaction.get(agentRef);

      if (!agentSnap.exists) {
        console.warn(`[AgentWorker] Agent ${agentId} not found during claim`);
        return;
      }

      const agentData = agentSnap.data() as Agent & { claimed?: boolean };

      // Only claim if still pending
      if (agentData?.status === 'pending' && !agentData?.claimed) {
        // Mark as claimed by setting a temporary 'claimed' field
        // The handler will transition it to 'running' immediately after
        transaction.update(agentRef, {
          claimed: true,
          claimedAt: new Date()
        });

        claimed = true;
      }
    });

    return claimed;
  } catch (error) {
    console.error(`[AgentWorker] Error claiming agent ${agentId}:`, error);
    return false;
  }
}

/**
 * Mark an agent as failed when no handler is available.
 */
async function markAgentAsFailed(agentId: string, jobId: string, errorMessage: string): Promise<void> {
  try {
    const agentRef = agentsRef.doc(agentId);
    await agentRef.update({
      status: 'failed',
      error: errorMessage
    });

    console.log(`[AgentWorker] Agent ${agentId} marked as failed: ${errorMessage}`);
  } catch (error) {
    console.error(`[AgentWorker] Failed to mark agent ${agentId} as failed:`, error);
  }
}
