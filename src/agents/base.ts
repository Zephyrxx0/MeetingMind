import { jobsRef, agentsRef, auditLogsRef } from '../db/firestore.js';
import { db } from '../config/firebase.js';
import { AgentHandler, AgentResult } from './types.js';
import { Agent, Job } from '../db/schema.js';
import { Transaction } from 'firebase-admin/firestore';

/**
 * Base class for all agent handlers.
 * Provides common functionality for:
 * - Fetching parent job (for transcript access)
 * - Managing agent status transitions (pending -> running -> complete/failed)
 * - Logging to audit trail
 * - Error handling and recovery
 */
export abstract class BaseAgentHandler implements AgentHandler {
  abstract type: Agent['type'];

  /**
   * Execute the agent. Handles status transitions and error handling.
   * Subclasses implement the 'run' method for actual processing logic.
   */
  async execute(agentId: string, jobId: string): Promise<void> {
    try {
      // 1. Transition to 'running' and verify job exists
      const jobResult = await this.transitionToRunning(agentId, jobId);
      
      if (jobResult === 'ALREADY_PROCESSED') {
        console.log(`[${this.type}Agent] Agent ${agentId} is already processed or not pending. Skipping execution.`);
        return;
      }

      if (!jobResult) {
        throw new Error(`Job ${jobId} not found. Details: jobResult was ${jobResult === null ? 'null' : typeof jobResult}`);
      }

      // 2. Execute the agent-specific logic
      const result = await this.run(jobResult, agentId);

      // 3. Transition to 'complete' with result
      await this.transitionToComplete(agentId, jobId, result);

    } catch (error) {
      console.error(`[${this.type}Agent] RAW ERROR CAUGHT in execute:`, error);
      // 4. Transition to 'failed' on error
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      await this.transitionToFailed(agentId, jobId, errorMessage);
      console.error(`[${this.type}Agent] Error executing agent ${agentId}:`, error);
    }
  }

  /**
   * Subclasses implement this method to perform agent-specific processing.
   * @param job - The parent job containing the transcript
   * @param agentId - The ID of the current agent
   * @returns The result of the agent's processing
   */
  protected abstract run(job: Job, agentId: string): Promise<AgentResult>;

  /**
   * Transition agent to 'running' status and fetch parent job.
   */
  private async transitionToRunning(agentId: string, jobId: string): Promise<Job | 'ALREADY_PROCESSED' | null> {
    let job: Job | 'ALREADY_PROCESSED' | null = null;

    try {
      await db.runTransaction(async (transaction: Transaction) => {
        const agentRef = agentsRef.doc(agentId);
        const jobRef = jobsRef.doc(jobId);

        // Perform all reads first to satisfy Firestore transaction requirements
        const agentSnap = await transaction.get(agentRef);
        const jobSnap = await transaction.get(jobRef);

        if (!agentSnap.exists) {
          throw new Error(`Agent ${agentId} not found`);
        }

        const agentData = agentSnap.data();
        if (agentData?.status !== 'pending') {
          console.log(`[${this.type}Agent] transitionToRunning: Agent ${agentId} status is ${agentData?.status}, skipping.`);
          job = 'ALREADY_PROCESSED';
          return;
        }

        if (!jobSnap.exists) {
          console.error(`[${this.type}Agent] transitionToRunning: CRITICAL: jobSnap.exists is false! jobId: ${jobId}, agentId: ${agentId}, agentStatus: ${agentData?.status}`);
          job = null; // Ensure job remains null
          return; // Will return null, which throws 'Job not found' in execute
        }

        job = jobSnap.data() as Job;

        // Update agent status after reads
        transaction.update(agentRef, {
          status: 'running'
        });

        // Log to audit trail
        const logRef = auditLogsRef.doc();
        transaction.set(logRef, {
          id: logRef.id,
          jobId,
          agentId,
          action: `${this.type} agent started`,
          timestamp: new Date(),
          details: {
            message: `Agent ${agentId} transitioned to running`
          }
        });
      });
    } catch (e) {
      console.error(`[${this.type}Agent] transactionToRunning: db.runTransaction THREW an error:`, e);
      throw e; // Rethrow to be caught by execute()
    }

    console.log(`[${this.type}Agent] transitionToRunning: returning job:`, job === null ? 'null' : (job === 'ALREADY_PROCESSED' ? 'ALREADY_PROCESSED' : 'valid_job'));
    return job;
  }

  /**
   * Transition agent to 'complete' status with result.
   */
  private async transitionToComplete(agentId: string, jobId: string, result: AgentResult): Promise<void> {
    await db.runTransaction(async (transaction: Transaction) => {
      const agentRef = agentsRef.doc(agentId);
      const agentSnap = await transaction.get(agentRef);

      if (!agentSnap.exists) {
        throw new Error(`Agent ${agentId} not found`);
      }

      transaction.update(agentRef, {
        status: 'complete',
        result: result.data
      });

      // Log to audit trail
      const logRef = auditLogsRef.doc();
      transaction.set(logRef, {
        id: logRef.id,
        jobId,
        agentId,
        action: `${this.type} agent completed`,
        timestamp: new Date(),
        details: {
          message: `Agent ${agentId} completed successfully`,
          result: result.data
        }
      });
    });

    console.log(`[${this.type}Agent] Agent ${agentId} completed successfully.`);
  }

  /**
   * Transition agent to 'failed' status with error message.
   */
  private async transitionToFailed(agentId: string, jobId: string, errorMessage: string): Promise<void> {
    try {
      await db.runTransaction(async (transaction: Transaction) => {
        const agentRef = agentsRef.doc(agentId);
        const agentSnap = await transaction.get(agentRef);

        if (!agentSnap.exists) {
          throw new Error(`Agent ${agentId} not found`);
        }

        transaction.update(agentRef, {
          status: 'failed',
          error: errorMessage
        });

        // Log to audit trail
        const logRef = auditLogsRef.doc();
        transaction.set(logRef, {
          id: logRef.id,
          jobId,
          agentId,
          action: `${this.type} agent failed`,
          timestamp: new Date(),
          details: {
            message: `Agent ${agentId} failed`,
            error: errorMessage
          }
        });
      });

      console.log(`[${this.type}Agent] Agent ${agentId} marked as failed.`);
    } catch (error) {
      console.error(`[${this.type}Agent] Failed to mark agent ${agentId} as failed:`, error);
    }
  }
}
