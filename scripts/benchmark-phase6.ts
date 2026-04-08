/**
 * RED baseline for phase 6 benchmark harness.
 * This intentionally fails so TDD can drive the implementation.
 */

console.log(JSON.stringify({
  runs: 0,
  durationsMs: [],
  medianMs: Number.POSITIVE_INFINITY,
  thresholdMs: 10000,
  pass: false,
}));

process.exitCode = 1;
