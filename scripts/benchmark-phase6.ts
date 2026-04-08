import { Hono } from 'hono';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

type Args = {
  fixture: string;
  runs: number;
  assertLtMs: number;
};

type JobStatus = 'pending' | 'processing' | 'completed' | 'failed';

type JobRecord = {
  id: string;
  transcript: string;
  status: JobStatus;
  createdAt: number;
  updatedAt: number;
};

type AgentRecord = {
  id: string;
  jobId: string;
  type: 'calendar' | 'task' | 'notes' | 'comms';
  status: 'pending' | 'running' | 'complete' | 'failed';
};

const fixtureMap: Record<string, string> = {
  short: 'transcript-short.txt',
  standard: 'transcript-standard.txt',
  edge: 'transcript-edge-empty.txt',
};

function parseArgs(argv: string[]): Args {
  const defaults: Args = {
    fixture: 'standard',
    runs: 5,
    assertLtMs: 10000,
  };

  const out = { ...defaults };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    const value = argv[i + 1];
    if (arg === '--fixture' && value) {
      out.fixture = value;
      i += 1;
    } else if (arg === '--runs' && value) {
      out.runs = Number.parseInt(value, 10);
      i += 1;
    } else if (arg === '--assert-lt-ms' && value) {
      out.assertLtMs = Number.parseInt(value, 10);
      i += 1;
    }
  }

  if (!Number.isFinite(out.runs) || out.runs <= 0) {
    throw new Error('--runs must be a positive integer');
  }
  if (!Number.isFinite(out.assertLtMs) || out.assertLtMs <= 0) {
    throw new Error('--assert-lt-ms must be a positive integer');
  }

  return out;
}

async function loadTranscript(fixtureArg: string): Promise<string> {
  const fixturesDir = path.resolve(process.cwd(), 'src/e2e/fixtures');
  const fileName = fixtureMap[fixtureArg] ?? fixtureArg;
  const fixturePath = path.isAbsolute(fileName) ? fileName : path.join(fixturesDir, fileName);
  return readFile(fixturePath, 'utf8');
}

function median(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 0) {
    return Math.round((sorted[mid - 1] + sorted[mid]) / 2);
  }
  return sorted[mid];
}

async function sleep(ms: number): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, ms));
}

function createHarness() {
  const jobs = new Map<string, JobRecord>();
  const agents = new Map<string, AgentRecord[]>();
  const app = new Hono();
  let jobCounter = 0;

  app.post('/api/v1/process', async (c) => {
    const body = await c.req.json();
    const transcript = typeof body?.transcript === 'string' ? body.transcript : '';
    if (transcript.trim().length === 0) {
      return c.json({ error: 'Invalid request data' }, 400);
    }

    const id = `bench-job-${++jobCounter}`;
    const now = Date.now();
    jobs.set(id, {
      id,
      transcript,
      status: 'pending',
      createdAt: now,
      updatedAt: now,
    });

    // Simulated supervisor+worker progression with deterministic delay profile.
    const progressionDelayMs = Math.max(20, Math.min(200, Math.floor(transcript.length / 15)));
    setTimeout(() => {
      const job = jobs.get(id);
      if (!job) return;
      job.status = 'processing';
      job.updatedAt = Date.now();
      jobs.set(id, job);

      agents.set(id, [
        {
          id: `bench-agent-${id}`,
          jobId: id,
          type: 'task',
          status: 'complete',
        },
      ]);

      const completed = jobs.get(id);
      if (!completed) return;
      completed.status = 'completed';
      completed.updatedAt = Date.now();
      jobs.set(id, completed);
    }, progressionDelayMs);

    return c.json({ jobId: id }, 201);
  });

  app.get('/api/v1/jobs/:jobId', (c) => {
    const { jobId } = c.req.param();
    const job = jobs.get(jobId);
    if (!job) {
      return c.json({ error: 'Job not found' }, 404);
    }
    const jobAgents = agents.get(jobId) ?? [];
    return c.json(
      {
        job,
        agents: jobAgents,
        conflicts: [],
        missingInfo: [],
      },
      200,
    );
  });

  return app;
}

async function benchmarkRun(app: Hono, transcript: string): Promise<number> {
  const start = Date.now();

  const processRes = await app.fetch(
    new Request('http://localhost/api/v1/process', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ transcript }),
    }),
  );

  if (processRes.status !== 201) {
    throw new Error(`Process request failed with ${processRes.status}`);
  }

  const { jobId } = (await processRes.json()) as { jobId: string };

  const maxPolls = 100;
  const pollDelayMs = 25;
  for (let i = 0; i < maxPolls; i += 1) {
    const retrievalRes = await app.fetch(new Request(`http://localhost/api/v1/jobs/${jobId}`));
    if (retrievalRes.status === 200) {
      const payload = (await retrievalRes.json()) as {
        job: { status: JobStatus };
        agents: Array<unknown>;
      };
      const hasAgents = payload.agents.length > 0;
      const terminal = payload.job.status === 'completed' || payload.job.status === 'failed';
      if (hasAgents || terminal) {
        return Date.now() - start;
      }
    }
    await sleep(pollDelayMs);
  }

  throw new Error(`Timed out waiting for benchmark job ${jobId}`);
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));
  const transcript = await loadTranscript(args.fixture);
  const app = createHarness();

  const durationsMs: number[] = [];
  for (let i = 0; i < args.runs; i += 1) {
    const elapsedMs = await benchmarkRun(app, transcript);
    durationsMs.push(elapsedMs);
  }

  const medianMs = median(durationsMs);
  const pass = medianMs < args.assertLtMs;

  // Note: use a very low threshold (e.g., --assert-lt-ms 1) to verify non-zero exit behavior.
  const summary = {
    runs: args.runs,
    durationsMs,
    medianMs,
    thresholdMs: args.assertLtMs,
    pass,
  };

  process.stdout.write(`${JSON.stringify(summary)}\n`);
  process.exitCode = pass ? 0 : 1;
}

main().catch((error) => {
  console.error('[benchmark-phase6] failed:', error instanceof Error ? error.message : String(error));
  const failSummary = {
    runs: 0,
    durationsMs: [],
    medianMs: 0,
    thresholdMs: 0,
    pass: false,
  };
  process.stdout.write(`${JSON.stringify(failSummary)}\n`);
  process.exitCode = 1;
});
