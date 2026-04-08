import { describe, it, expect } from 'vitest';
import { markPerf, summarizePerf } from '../perf.js';

describe('performance markers', () => {
  it('orders stages and computes duration deltas', () => {
    markPerf('job-perf-1', 'job_detected', 1_000);
    markPerf('job-perf-1', 'job_processing_started', 1_040);
    markPerf('job-perf-1', 'agents_spawned', 1_120);

    const summary = summarizePerf('job-perf-1');

    expect(summary.jobId).toBe('job-perf-1');
    expect(summary.stages.map((s) => s.stage)).toEqual([
      'job_detected',
      'job_processing_started',
      'agents_spawned',
    ]);
    expect(summary.totalDurationMs).toBe(120);
    expect(summary.durationsMs['job_detected->job_processing_started']).toBe(40);
    expect(summary.durationsMs['job_processing_started->agents_spawned']).toBe(80);
  });
});
