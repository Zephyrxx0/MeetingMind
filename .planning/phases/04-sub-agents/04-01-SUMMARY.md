---
phase: 04-sub-agents
plan: 01
subsystem: api
tags: [firestore, agents, worker, lifecycle, ai-sdk]
requires:
  - phase: 03-supervisor
    provides: Firestore schema, supervisor job spawning, and pending agent creation
provides:
  - Agent execution lifecycle base class with status transitions and audit logging
  - Firestore worker listener that detects pending agents and dispatches by type
  - Gemini SDK dependencies required for upcoming agent implementations
affects: [04-02, 04-03, supervisor, agent-runtime]
tech-stack:
  added: [ai, @ai-sdk/google]
  patterns: [transactional agent claiming, base handler lifecycle, type-routed worker dispatch]
key-files:
  created: [src/agents/types.ts, src/agents/base.ts, src/agents/worker.ts]
  modified: [package.json, package-lock.json]
key-decisions:
  - "Centralize agent lifecycle transitions in BaseAgentHandler to keep all sub-agents consistent."
  - "Use Firestore transaction-based claim checks in worker listener to avoid double-processing across workers."
patterns-established:
  - "Base Agent Pattern: subclass implements run(job, agentId), base class owns transitions and audit logs."
  - "Worker Routing Pattern: pending query + transaction claim + handler registry dispatch by agent type."
requirements-completed: [SUB-01, SUB-05]
duration: 14 min
completed: 2026-04-08
---

# Phase 04 Plan 01: Agent Framework & Base Class Summary

**Agent lifecycle infrastructure now transitions Firestore agents from pending to running to complete/failed with a listener-based worker dispatcher and Gemini-ready dependencies.**

## Performance

- **Duration:** 14 min
- **Started:** 2026-04-08T08:38:04Z
- **Completed:** 2026-04-08T08:52:06Z
- **Tasks:** 3
- **Files modified:** 5

## Accomplishments
- Installed `ai` and `@ai-sdk/google` so sub-agents can use Gemini in upcoming plans.
- Implemented shared agent interfaces and `BaseAgentHandler` for Firestore status transitions + audit trail writes.
- Implemented `src/agents/worker.ts` with `agentsRef` pending listener, safe transactional claim checks, and type-based handler dispatch.

## Task Commits

Each task was committed atomically:

1. **Task 1: Install AI dependencies** - `d013331` (chore)
2. **Task 2: Define Agent Types and Base Class** - `2e7bd39` (feat)
3. **Task 3: Implement Agent Worker Listener** - `63eb51e` (feat)

## Files Created/Modified
- `src/agents/types.ts` - Agent handler contracts and result shape.
- `src/agents/base.ts` - Shared agent execution lifecycle with status transitions and audit logging.
- `src/agents/worker.ts` - Pending-agent listener, transactional claim path, and handler dispatch.
- `package.json` - Added AI SDK dependencies.
- `package-lock.json` - Lockfile updates from dependency install.

## Decisions Made
- Centralized lifecycle logic in `BaseAgentHandler` to reduce divergence risk when adding calendar/task/notes/comms handlers.
- Added transaction-gated claiming in worker listener so parallel workers cannot process the same pending agent twice.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Removed unused claim function parameter and tightened claim guard**
- **Found during:** Task 3 (Implement Agent Worker Listener)
- **Issue:** Initial claim helper accepted an unused agent type parameter and did not guard against pre-claimed pending docs.
- **Fix:** Removed unused parameter and required both `status === 'pending'` and `!claimed` before claiming.
- **Files modified:** `src/agents/worker.ts`
- **Verification:** `npx tsx -e "import('./src/agents/worker.js')"`
- **Committed in:** `63eb51e`

---

**Total deviations:** 1 auto-fixed (1 bug)
**Impact on plan:** No scope creep; fix strengthens concurrency safety required by the plan.

## Issues Encountered
- `npm run build` fails due to pre-existing NodeNext import extension issues in unrelated MCP/auth test files; this did not block required plan verifications.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness
- Ready for `04-02-PLAN.md` to implement concrete calendar/task handlers on top of the new base/worker framework.
- No blockers for progressing to the next plan.

---
*Phase: 04-sub-agents*
*Completed: 2026-04-08*
