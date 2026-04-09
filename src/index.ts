import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { serve } from '@hono/node-server';
import { env } from './config/env.js';
import { processRouter } from './api/process.js';
import { jobsRouter } from './api/jobs.js';
import { agentsRouter } from './api/agents.js';
import { conflictsRouter } from './api/conflicts.js';
import { approveRouter } from './api/approve.js';
import { startVoltAgentSupervisor } from './supervisor/VoltAgent.js';
import { startAgentWorker } from './agents/worker.js';

/**
 * MeetingMind HTTP Gateway
 * Lightweight Hono server for handling incoming requests
 */
const app = new Hono();

app.use('*', cors({
  origin: '*',
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization'],
}));

/**
 * API Routes
 */
app.route('/api/v1/process', processRouter);
app.route('/api/v1/approve', approveRouter);
app.route('/api/v1/jobs', jobsRouter);
app.route('/api/v1/agents', agentsRouter);
app.route('/api/v1/jobs/:jobId/conflicts', conflictsRouter);

/**
 * Health check endpoint
 * Used by Cloud Run for container health monitoring
 */
app.get('/health', (c) => {
  return c.json({ status: 'ok' });
});

/**
 * Root endpoint
 */
app.get('/', (c) => {
  return c.json({
    service: 'MeetingMind Orchestration Stack',
    version: '1.0.0',
    status: 'ready'
  });
});

/**
 * Start the server
 */
const port = env.PORT;
console.log(`🚀 MeetingMind server starting on port ${port}...`);
console.log(`📊 Environment: ${env.NODE_ENV}`);

// Start the supervisor to listen for pending jobs
startVoltAgentSupervisor();

// Start the worker to process pending sub-agents
startAgentWorker();

serve({
  fetch: app.fetch,
  port,
});

console.log(`✅ Server running at http://localhost:${port}`);
console.log(`🔍 Health check: http://localhost:${port}/health`);
