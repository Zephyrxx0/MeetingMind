import { describe, it, expect } from 'vitest';
import {
  CLOUDRUN_LAUNCH_POLICY,
  validateCloudRunDeployFlags,
} from '../cloudrun.js';

describe('cloud run launch policy', () => {
  it('exports exact launch constraints', () => {
    expect(CLOUDRUN_LAUNCH_POLICY.memory).toBe('256Mi');
    expect(CLOUDRUN_LAUNCH_POLICY.cpu).toBe('1');
    expect(CLOUDRUN_LAUNCH_POLICY.minInstances).toBe(0);
    expect(CLOUDRUN_LAUNCH_POLICY.maxInstances).toBe(1);
    expect(CLOUDRUN_LAUNCH_POLICY.timeoutSeconds).toBe(60);
    expect(CLOUDRUN_LAUNCH_POLICY.port).toBe(8080);
  });

  it('validates deploy config object against launch policy', () => {
    const parsed = validateCloudRunDeployFlags({
      memory: '256Mi',
      cpu: '1',
      minInstances: 0,
      maxInstances: 1,
      timeoutSeconds: 60,
      port: 8080,
    });

    expect(parsed.valid).toBe(true);
    expect(parsed.errors).toEqual([]);
  });
});
