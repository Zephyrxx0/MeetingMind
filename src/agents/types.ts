import { Agent } from '../db/schema.js';

/**
 * Interface for agent handlers that process specific agent types.
 * Each handler is responsible for executing the agent's task and
 * managing its lifecycle (status transitions, error handling).
 */
export interface AgentHandler {
  /**
   * The type of agent this handler processes.
   */
  type: Agent['type'];

  /**
   * Execute the agent's task.
   * @param agentId - The ID of the agent document in Firestore
   * @param jobId - The ID of the parent job document
   * @returns Promise that resolves when execution completes
   */
  execute(agentId: string, jobId: string): Promise<void>;
}

/**
 * Result structure for agent execution.
 */
export interface AgentResult {
  success: boolean;
  data?: unknown;
  error?: string;
}
