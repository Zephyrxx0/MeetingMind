import { Hono } from 'hono';
import { serve } from '@hono/node-server';
import { env } from './config/env.js';

/**
 * MeetingMind HTTP Gateway
 * Lightweight Hono server for handling incoming requests
 */
const app = new Hono();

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

serve({
  fetch: app.fetch,
  port,
});

console.log(`✅ Server running at http://localhost:${port}`);
console.log(`🔍 Health check: http://localhost:${port}/health`);

