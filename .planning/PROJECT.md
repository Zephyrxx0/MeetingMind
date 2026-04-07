# MeetingMind Orchestration Stack (Node.js/TypeScript Implementation)

## What This Is
A multi-agent AI system that converts unstructured meeting transcripts into fully organized workdays. This implementation focuses on the orchestration stack - the coordinator and specialized agents that work in parallel to process meeting transcripts into calendar events, tasks, structured notes, and follow-up messages.

## Core Value
The system saves users 15-25 minutes per meeting by automating the extraction of action items, creation of calendar blocks, assignment of tasks, updating of notes, and drafting of follow-ups in under 10 seconds.

## Requirements

### Validated
(None yet — ship to validate)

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
| Node.js/TypeScript implementation | Chosen for familiarity and ecosystem | — Pending |
| NestJS framework selection | Provides modular architecture and built-in features for microservices | — Pending |
| Use of Google Workspace MCP tools | Enables real API integrations without custom auth handling | — Pending |
| Firestore for data storage | Provides real-time listeners and serverless scaling | — Pending |
| Parallel agent execution | Maximizes processing speed for time-sensitive workflow | — Pending |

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

---
*Last updated: Wed Apr 08 2026 after initialization*