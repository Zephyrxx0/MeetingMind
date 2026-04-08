type PerfStageEntry = {
  stage: string;
  at: number;
};

type PerfSummary = {
  jobId: string;
  stages: PerfStageEntry[];
  durationsMs: Record<string, number>;
  totalDurationMs: number;
};

const perfByJob = new Map<string, PerfStageEntry[]>();

export function markPerf(jobId: string, stage: string, at: number = Date.now()): void {
  const existing = perfByJob.get(jobId) ?? [];
  existing.push({ stage, at });
  perfByJob.set(jobId, existing);
}

export function summarizePerf(jobId: string): PerfSummary {
  const stages = [...(perfByJob.get(jobId) ?? [])].sort((a, b) => a.at - b.at);

  const durationsMs: Record<string, number> = {};
  for (let i = 1; i < stages.length; i += 1) {
    const previous = stages[i - 1];
    const current = stages[i];
    durationsMs[`${previous.stage}->${current.stage}`] = current.at - previous.at;
  }

  const totalDurationMs =
    stages.length > 1 ? stages[stages.length - 1].at - stages[0].at : 0;

  return {
    jobId,
    stages,
    durationsMs,
    totalDurationMs,
  };
}
