# MeetingMind Orchestration Stack (Node.js/TypeScript Implementation)

## What This Is
A multi-agent AI system that converts unstructured meeting transcripts into fully organized workdays. This implementation focuses on the orchestration stack - the coordinator and specialized agents that work in parallel to process meeting transcripts into calendar events, tasks, structured notes, and follow-up messages.

## Core Value
The system saves users 15-25 minutes per meeting by automating the extraction of action items, creation of calendar blocks, assignment of tasks, updating of notes, and drafting of follow-ups in under 10 seconds.

## Requirements

### Validated
- [x] Node.js/TypeScript project initialization — Validated in Phase 1: Foundation & Setup
- [x] Hono HTTP Gateway with health check endpoint — Validated in Phase 1: Foundation & Setup
- [x] Environment variable validation with Zod — Validated in Phase 1: Foundation & Setup
- [x] Firebase/Firestore connection with ADC support — Validated in Phase 1: Foundation & Setup
- [x] Cloud Run Dockerfile with multi-stage Alpine build — Validated in Phase 1: Foundation & Setup
- [x] GitHub Actions CI/CD pipeline with minimal resource constraints — Validated in Phase 1: Foundation & Setup

### Active
- [ ] Implement primary orchestrator agent that parses transcripts and delegates to sub-agents
- [ ] Build calendar agent for Google Calendar integration (event creation, conflict detection)
- [ ] Build task agent for Google Tasks integration (action item conversion)
- [ ] Build notes agent for Google Docs integration (structured meeting notes)
- [ ] Build communications agent for Gmail integration (follow-up email drafting)
- [ ] Implement conflict resolution system for detecting scheduling conflicts and missing task owners
- [ ] Create approval workflow for user review and editing of agent outputs
- [ ] Implement Firestore database schema for job tracking and audit trails
- [ ] Build REST API endpoints for processing transcripts and handling approvals
- [ ] Design real-time dashboard for monitoring agent progress and approvals

### Out of Scope
- [ ] Natural language understanding beyond meeting transcript parsing — using established LLMs for extraction
- [ ] User authentication beyond OAuth 2.0 for Google Workspace access — relying on standard OAuth flows
- [ ] Offline processing capabilities — requiring internet connectivity for Google Workspace MCP tools
- [ ] Custom LLM training — leveraging pre-trained models (Gemini 2.0 Flash) for reasoning tasks

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Node.js/TypeScript implementation | Chosen for familiarity and ecosystem | ✓ Implemented (Phase 1) |
| Hono framework for HTTP Gateway | Lightweight, modern, optimized for edge/serverless deployments | ✓ Implemented (Phase 1) |
| Zod for environment validation | Type-safe schema validation with excellent TypeScript integration | ✓ Implemented (Phase 1) |
| Application Default Credentials for Firebase | Eliminates service account keys in production, secure credential management | ✓ Implemented (Phase 1) |
| Multi-stage Alpine Docker build | Minimizes image size for Cloud Run, separates build and runtime dependencies | ✓ Implemented (Phase 1) |
| Workload Identity Federation for CI/CD | More secure than service account keys, follows GCP best practices | ✓ Implemented (Phase 1) |
| Use of Google Workspace MCP tools | Enables real API integrations without custom auth handling | — Planned (Phase 2) |
| Firestore for data storage | Provides real-time listeners and serverless scaling | — Planned (Phase 3) |
| Parallel agent execution | Maximizes processing speed for time-sensitive workflow | — Planned (Phase 4) |

## Evolution
This document evolves at phase transitions and milestone boundaries.

**After each phase transition** (via `/gsd-transition`):
1. Requirements invalidated? → Move to Out of Scope with reason
2. Requirements validated? → Move to Validated with phase reference
3. New requirements emerged? → Add to Active
4. Decisions to log? → Add to Key Decisions
5. "What This Is" still accurate? → Update if drifted

**After each milestone** (via `/gsd-complete-milestone`):
1. Full review of all sections
2. Core Value check — still the right priority?
3. Audit Out of Scope — reasons still valid?
4. Update Context with current state

## Current State

**Phase 1: Foundation & Setup** — Complete (2026-04-08)

Established Node.js/TypeScript project with Hono HTTP Gateway, Zod environment validation, Firebase/Firestore integration, and Cloud Run deployment pipeline. All automated verification checks passed. Human verification pending for Cloud Run deployment and Firebase connection in production environment.

---
*Last updated: Wed Apr 08 2026 after Phase 1 completion*