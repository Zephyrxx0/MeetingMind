# Phase 06 — Polish, Testing & Launch Research

**Date:** 2026-04-08  
**Status:** Complete  
**Scope:** Production-readiness of existing Node.js/Hono + Firestore + Cloud Run stack with measurable performance and deployment confidence.

## What Exists Today (Codebase Reality)

- Runtime: Node.js + TypeScript + Hono (`src/index.ts`) with `/health` endpoint.
- Background processing starts at boot:
  - `startVoltAgentSupervisor()` (`src/supervisor/VoltAgent.ts`)
  - `startAgentWorker()` (`src/agents/worker.ts`)
- Data layer: Firestore via `firebase-admin`, typed with `zod` schemas (`src/db/schema.ts`, `src/db/firestore.ts`).
- APIs present for process, approval, jobs, agents, conflicts.
- CI/CD exists: `.github/workflows/deploy.yml` deploys to Cloud Run with `--memory=256Mi --min-instances=0 --max-instances=1 --timeout=60`.
- Docker is already multi-stage Alpine (`Dockerfile`) and production runs as non-root `node` user.

## Key Constraints for Phase 06

1. **Do not change architecture.** This phase should harden and validate existing behavior, not redesign it.
2. **Keep stack consistent.** Use existing tools only (`vitest`, Hono, zod, firebase-admin, GitHub Actions).
3. **Production target is Cloud Run minimal resources.** Favor measurable tuning over speculative optimization.
4. **Performance goal must be testable.** “<10s processing” needs repeatable benchmark harness.

## Recommended Workstreams

### A) End-to-End Validation with Realistic Transcript Fixtures

Implement a deterministic E2E harness that exercises:
- Transcript ingestion (`POST /api/v1/process`)
- Supervisor + worker orchestration transitions
- Agent output retrieval APIs
- Approval/commit path safety behavior

Use fixture classes:
- short/simple transcript
- medium transcript with mixed actions
- edge transcript (empty/noise/missing owners/conflicts)

Expected output should assert **state transitions and structural guarantees**, not brittle LLM exact text.

### B) Performance Profiling + Optimization

Most likely bottlenecks from current code:
- Firestore listener fanout + transaction churn in supervisor/worker loops.
- Serial behavior hidden inside handlers or commit paths.
- Repeated reads for job/agent conflict aggregation APIs.

Approach:
1. Add phase-local benchmark runner (script) using fixtures.
2. Capture per-stage timings: process accept, agent queueing, all-agents-complete, approval read path.
3. Optimize high-impact hotspots only (query/loop reductions, avoid duplicate reads, remove unnecessary sync points).

### C) Cloud Run Runtime Hardening

Current deployment flags are mostly correct. Validate and tighten:
- Keep `min-instances=0` for scale-to-zero.
- Ensure startup path is resilient (listeners boot without blocking HTTP readiness).
- Confirm memory headroom under fixture load remains stable at 256Mi target.
- Ensure `/health` remains lightweight and does not depend on Firestore roundtrips.

### D) Launch Documentation

Document only what is needed to ship and operate:
- local run + test
- deploy pipeline expectations/secrets
- runbook for common failures (Firestore auth, Cloud Run cold start, failed worker claim)
- performance results baseline and pass threshold

## Don’t-Hand-Roll Guidance

- **Do not add new test frameworks.** Use existing `vitest`.
- **Do not add observability platform dependencies in this phase.** Use structured logs + benchmark script output.
- **Do not replace Docker base/runtime strategy unless measured gain is demonstrated.**

## Common Pitfalls to Avoid

1. **Testing only unit paths and calling it E2E.** Must include queue/listener orchestration behavior.
2. **Benchmarking with mocked DB only.** Include integration-style timing against Firestore-backed paths where feasible.
3. **Optimizing for average only.** Capture p95/p99 for transcript fixture runs.
4. **Changing API payload contracts in “polish” phase.** Keep dashboard-facing schemas stable.
5. **Manual-only release checks.** Every plan task must have a fast automated verify command.

## Validation Architecture

To satisfy Nyquist validation for this phase:

- Sampling cadence:
  - After each task: targeted vitest command (<60s target)
  - After each plan: `npm test` and `npm run build`
- Mandatory artifacts:
  - benchmark script + fixture set
  - e2e/integration test file(s) for process→agent lifecycle path
  - deployment readiness doc with concrete pass/fail checks
- Final gate:
  - processing benchmark median <10s on defined fixture class
  - no failing tests
  - build succeeds

## Plan Inputs for gsd-planner

Use this phase objective decomposition:

1. E2E test coverage + fixture harness
2. Performance benchmark + targeted optimization
3. Cloud Run/deploy hardening verification
4. Ship docs + runbook

Each should become executable plans with concrete files, commands, and measurable done criteria.
