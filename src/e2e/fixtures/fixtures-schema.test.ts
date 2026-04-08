import { describe, it, expect } from 'vitest';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { DashboardJobShape, ProcessResponseShape } from './expected-shapes.js';

const fixturesDir = path.resolve(process.cwd(), 'src/e2e/fixtures');

describe('fixtures schema smoke checks', () => {
  it('classifies short, standard, and edge fixtures by content profile', async () => {
    const shortRaw = await readFile(path.join(fixturesDir, 'transcript-short.txt'), 'utf8');
    const standardRaw = await readFile(path.join(fixturesDir, 'transcript-standard.txt'), 'utf8');
    const edgeRaw = await readFile(path.join(fixturesDir, 'transcript-edge-empty.txt'), 'utf8');

    const shortLines = shortRaw.split(/\r?\n/).filter((line) => line.trim().length > 0);
    const standardLines = standardRaw.split(/\r?\n/).filter((line) => line.trim().length > 0);

    expect(shortLines.length).toBeGreaterThanOrEqual(2);
    expect(standardLines.length).toBeGreaterThanOrEqual(10);
    expect(edgeRaw.trim().length).toBe(0);
  });

  it('exports required response contract keys (RED intentional mismatch)', () => {
    expect(ProcessResponseShape).toHaveProperty('jobId');

    expect(DashboardJobShape).toHaveProperty('job');
    expect(DashboardJobShape).toHaveProperty('agents');
    expect(DashboardJobShape).toHaveProperty('conflicts');
    expect(DashboardJobShape).toHaveProperty('missingInfo');
    expect(DashboardJobShape).toHaveProperty('approval');
  });
});
