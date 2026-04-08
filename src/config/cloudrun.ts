export const CLOUDRUN_LAUNCH_POLICY = {
  memory: '256Mi',
  cpu: '1',
  minInstances: 0,
  maxInstances: 1,
  timeoutSeconds: 60,
  port: 8080,
} as const;

export type CloudRunDeployFlags = {
  memory: string;
  cpu: string;
  minInstances: number;
  maxInstances: number;
  timeoutSeconds: number;
  port: number;
};

export function validateCloudRunDeployFlags(flags: CloudRunDeployFlags): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  if (flags.memory !== CLOUDRUN_LAUNCH_POLICY.memory) {
    errors.push(`memory must be ${CLOUDRUN_LAUNCH_POLICY.memory}`);
  }
  if (flags.cpu !== CLOUDRUN_LAUNCH_POLICY.cpu) {
    errors.push(`cpu must be ${CLOUDRUN_LAUNCH_POLICY.cpu}`);
  }
  if (flags.minInstances !== CLOUDRUN_LAUNCH_POLICY.minInstances) {
    errors.push(`minInstances must be ${CLOUDRUN_LAUNCH_POLICY.minInstances}`);
  }
  if (flags.maxInstances !== CLOUDRUN_LAUNCH_POLICY.maxInstances) {
    errors.push(`maxInstances must be ${CLOUDRUN_LAUNCH_POLICY.maxInstances}`);
  }
  if (flags.timeoutSeconds !== CLOUDRUN_LAUNCH_POLICY.timeoutSeconds) {
    errors.push(`timeoutSeconds must be ${CLOUDRUN_LAUNCH_POLICY.timeoutSeconds}`);
  }
  if (flags.port !== CLOUDRUN_LAUNCH_POLICY.port) {
    errors.push(`port must be ${CLOUDRUN_LAUNCH_POLICY.port}`);
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
