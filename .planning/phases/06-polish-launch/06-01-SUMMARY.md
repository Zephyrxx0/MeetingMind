---
phase: 06-polish-launch
plan: 01
subsystem: testing
tags: [vitest, hono, firestore, fixtures, e2e]
requires:
  - phase: 05-approval-workflow
    provides: retrieval APIs and approval-compatible dashboard payload shape
provides:
  - Deterministic transcript fixture corpus for short, standard, and whitespace-edge inputs
  - Process-to-retrieval lifecycle integration test coverage over mounted API routes
  - Fixture contract regression tests for expected response keys and fixture quality
affects: [06-02-PLAN.md, launch-readiness, regression-testing]
tech-stack:
  added: []
  patterns:
    - Fixture-driven integration tests using shared Hono route composition
    - Shape-contract assertions focused on stable keys rather than LLM text content
key-files:
  created:
    - src/e2e/fixtures/transcript-short.txt
    - src/e2e/fixtures/transcript-standard.txt
    - src/e2e/fixtures/transcript-edge-empty.txt
    - src/e2e/fixtures/expected-shapes.ts
    - src/e2e/process-lifecycle.test.ts
    - src/e2e/fixtures/fixtures-schema.test.ts
  modified:
    - src/api/process.ts
key-decisions:
  - "Reject whitespace-only transcripts in process validation by trimming input in schema refinement."
  - "Assert dashboard/process response structural keys only to keep E2E tests deterministic across LLM variations."
patterns-established:
  - "Lifecycle E2E tests mount production route topology under /api/v1 for parity with index.ts"
  - "Fixture sanity tests enforce minimum line counts and whitespace behavior as quality gate"
requirements-completed: [POLISH-01]
duration: 39m
completed: 2026-04-08
---

# Phase 6 Plan 1: E2E lifecycle tests and fixture contracts for launch baseline Summary

**Fixture-driven process-to-dashboard lifecycle validation now proves job creation, retrieval contract shape, and empty transcript rejection with deterministic launch-grade tests.**

## Performance

- **Duration:** 39m
- **Started:** 2026-04-08T14:51:12Z
- **Completed:** 2026-04-08T15:30:00Z
- **Tasks:** 3
- **Files modified:** 7

## Accomplishments
- Added reusable transcript fixtures for short, standard, and whitespace-edge processing scenarios.
- Implemented end-to-end lifecycle tests covering `POST /api/v1/process` and `GET /api/v1/jobs/:jobId` shape guarantees.
- Added fixture-schema regression tests and contract-key checks to prevent fixture drift.

## Task Commits

Each task was committed atomically:

1. **Task 1: Create launch fixture corpus and expected-shape contracts** - `2184c26` (feat)
2. **Task 2: Add process-to-retrieval lifecycle E2E test** - `59f5d01` (test, RED), `1b01720` (feat, GREEN)
3. **Task 3: Add fixture sanity test to guard regression in test data quality** - `aadcd41` (test, RED), `a4a96ad` (feat, GREEN)

## Files Created/Modified
- `src/e2e/fixtures/transcript-short.txt` - concise transcript fixture with actionable follow-up
- `src/e2e/fixtures/transcript-standard.txt` - multi-speaker transcript fixture with actions, date, and decision
- `src/e2e/fixtures/transcript-edge-empty.txt` - whitespace-only fixture for 400 path validation
- `src/e2e/fixtures/expected-shapes.ts` - typed response-shape contracts for process and dashboard retrieval
- `src/e2e/process-lifecycle.test.ts` - lifecycle integration tests over process/jobs/agents/conflicts routes
- `src/e2e/fixtures/fixtures-schema.test.ts` - fixture readability, classification, and contract-key regression tests
- `src/api/process.ts` - whitespace-trim validation refinement for transcript correctness

## Decisions Made
- Enforced transcript non-emptiness using `trim()`-aware schema validation to align API behavior with edge-fixture expectations.
- Kept E2E assertions contract-oriented (required keys + status codes) instead of brittle content snapshots.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Fixed acceptance of whitespace-only transcripts**
- **Found during:** Task 2 (lifecycle E2E GREEN step)
- **Issue:** `z.string().min(1)` accepted whitespace payloads and returned `201` instead of rejecting invalid transcript input.
- **Fix:** Updated `ProcessRequestSchema` to use trim-aware refinement and return 400 for whitespace-only transcripts.
- **Files modified:** `src/api/process.ts`
- **Verification:** `npm test -- src/e2e/process-lifecycle.test.ts`
- **Committed in:** `1b01720`

---

**Total deviations:** 1 auto-fixed (Rule 1 bug)
**Impact on plan:** Required for correctness of planned edge-case behavior; no scope creep.

## Issues Encountered
- Task 1 verify command referenced `fixtures-schema.test.ts` before Task 3 created full assertions. A minimal temporary test scaffold was introduced to satisfy verification flow, then fully implemented and committed in Task 3 TDD sequence.

## User Setup Required
None - no external service configuration required.

## Known Stubs
None.

## Next Phase Readiness
- Phase 06-02 can now benchmark deterministic standard transcript runs with stable fixture input.
- Baseline lifecycle and contract tests are in place to catch regressions during performance instrumentation.

## Self-Check: PASSED

- Verified required files exist on disk.
- Verified all task commit hashes are present in git history.

---
*Phase: 06-polish-launch*
*Completed: 2026-04-08*
