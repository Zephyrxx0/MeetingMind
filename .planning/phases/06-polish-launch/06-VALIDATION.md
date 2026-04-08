---
phase: 06
slug: polish-launch
status: draft
nyquist_compliant: false
wave_0_complete: true
created: 2026-04-08
---

# Phase 06 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest |
| **Config file** | package.json scripts (`test`: `vitest run`) |
| **Quick run command** | `npm test -- src/e2e/process-lifecycle.test.ts` |
| **Full suite command** | `npm test && npm run build` |
| **Estimated runtime** | ~45 seconds |

---

## Sampling Rate

- **After every task commit:** Run `npm test -- <targeted-file>`
- **After every plan wave:** Run `npm test`
- **Before `/gsd-verify-work`:** `npm test && npm run build` must pass
- **Max feedback latency:** 60 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 06-01-01 | 01 | 1 | POLISH-01 | e2e | `npm test -- src/e2e/process-lifecycle.test.ts` | ✅ | ⬜ pending |
| 06-01-02 | 01 | 1 | POLISH-01 | fixture validation | `npm test -- src/e2e/fixtures/fixtures-schema.test.ts` | ✅ | ⬜ pending |
| 06-02-01 | 02 | 2 | POLISH-02 | benchmark | `node --loader tsx scripts/benchmark-phase6.ts --fixture standard --runs 5 --assert-lt-ms 10000` | ✅ | ⬜ pending |
| 06-02-02 | 02 | 2 | POLISH-02 | unit/integration | `npm test -- src/supervisor/__tests__/VoltAgent.performance.test.ts` | ✅ | ⬜ pending |
| 06-03-01 | 03 | 3 | POLISH-03 | config | `npm test -- src/config/__tests__/cloudrun-config.test.ts` | ✅ | ⬜ pending |
| 06-03-02 | 03 | 3 | POLISH-04 | build/docs gate | `npm run build` | ✅ | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

Existing infrastructure covers all phase requirements.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Cloud Run scale-to-zero observed in deployed environment | POLISH-03 | Requires real Cloud Run runtime behavior | Deploy, wait idle period, hit `/health`, confirm service cold-starts and returns 200 |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 60s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
