export const ProcessResponseShape = {
  jobId: 'string',
} as const;

export const DashboardJobShape = {
  job: 'object',
  agents: 'array',
  conflicts: 'array',
  missingInfo: 'array',
} as const;
