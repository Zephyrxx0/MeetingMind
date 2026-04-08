# Project Roadmap

**Project:** MeetingMind Orchestration Stack  
**Architecture Focus:** Node.js/TypeScript, Google Cloud Run (minimal resources), Firestore, VoltAgent, MCP  

This roadmap outlines the phases of development required to build the MeetingMind system. Each phase builds upon the previous one to reach a functional, deployed prototype.

## Phase 1: Foundation & Setup
**Goal:** Establish the repository, core infrastructure, and deployment pipeline for a minimal-resource Google Cloud Run environment.  
**Status:** 🔄 In Progress (1/2 plans complete)

### Completed
* ✅ Initialize Node.js/TypeScript project.
* ✅ Set up Hono as the lightweight HTTP Gateway.

### In Progress
* 🔄 Configure Firebase/Firestore connection (Firebase Admin SDK).
* 🔄 Create initial Dockerfile for Cloud Run deployment.
* 🔄 Set up basic GitHub Actions CI/CD for deploying to Cloud Run.

## Phase 2: MCP Integration & Tooling
**Goal:** Connect to Google Workspace APIs using the Model Context Protocol (MCP) securely.
* Integrate `@modelcontextprotocol/sdk`.
* Set up connection to `@alanxchen/google-workspace-mcp` server.
* Implement OAuth 2.0 flow for Google Workspace access.
* Create MCP tool abstraction layers with Zod validation for Calendar, Tasks, Docs, and Gmail.
* Test tool connectivity and error handling.

**Plans:** 2 plans
- [x] 02-01-PLAN.md — Set up Google Workspace OAuth and MCP client base
- [x] 02-02-PLAN.md — Abstraction layers for Tools with Zod validation

## Phase 3: VoltAgent Supervisor & Core Database Schema
**Goal:** Implement the primary orchestration engine and database structure.
* Design and implement the Firestore schema (`jobs`, `agents`, `audit_log`).
* Initialize the `VoltAgent` supervisor runtime.
* Implement the HTTP Gateway (`POST /api/v1/process`) to parse requests and create jobs in Firestore.
* Build the job initiation and state synchronization loop using Firestore listeners.

**Plans:** 1/3 plans executed
- [x] 03-01-PLAN.md — Firestore Schema & Models
- [x] 03-02-PLAN.md — HTTP Gateway POST /api/v1/process
- [x] 03-03-PLAN.md — VoltAgent Supervisor & Sync Loop

## Phase 4: Sub-Agent Implementation
**Goal:** Build the specialized agents to process transcripts concurrently.  
**Status:** ✅ Complete (3/3 plans complete)

**Plans:** 3 plans
- [x] 04-01-PLAN.md — Agent Framework & Base Class
- [x] 04-02-PLAN.md — Calendar & Task Agents
- [x] 04-03-PLAN.md — Notes & Comms Agents + Full Wiring

**Requirements:**
* **SUB-01:** Calendar Agent (Extract meeting events and conflicts)
* **SUB-02:** Task Agent (Extract action items and assignees)
* **SUB-03:** Notes Agent (Format structured meeting summaries)
* **SUB-04:** Comms Agent (Draft follow-up emails)
* **SUB-05:** Parallel execution and wiring to supervisor

## Phase 5: Approval Workflow & UI Integration
**Goal:** Ensure human-in-the-loop review before committing changes to Google Workspace.
* Build endpoints for retrieving job state and agent outputs for the frontend Dashboard.
* Implement the "Commit Phase" in the Supervisor (writing approved changes via MCP).
* Finalize the audit trail logging mechanism in Firestore.
* Implement conflict resolution and missing information handling.

**Status:** 🔄 In Progress (1/3 plans complete)

**Plans:** 3 plans
- [x] 05-01-PLAN.md — Approval Commit Engine and Approval/Audit Schemas
- [x] 05-02-PLAN.md — Job/Agent/Conflict Retrieval APIs for Dashboard
- [x] 05-03-PLAN.md — Conflict Resolution Storage and Commit-Phase Consumption

## Phase 6: Polish, Testing & Launch
**Goal:** Finalize the application for production deployment on Cloud Run.
* Conduct end-to-end testing with sample transcripts.
* Optimize concurrent agent execution for speed (target <10s processing time).
* Review Cloud Run configuration for minimal resource utilization (scale-to-zero, memory limits).
* Final documentation and deployment.

**Plans:** 3 plans
- [ ] 06-01-PLAN.md — E2E lifecycle tests and fixture contracts for launch baseline
- [ ] 06-02-PLAN.md — Benchmark harness and orchestration performance instrumentation
- [ ] 06-03-PLAN.md — Cloud Run launch hardening, runbook, and final human verification
