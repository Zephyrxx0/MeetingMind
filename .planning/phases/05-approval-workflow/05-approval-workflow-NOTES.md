# Phase 5: Approval Workflow & UI Integration Notes

## Goal
Ensure human-in-the-loop review before committing changes to Google Workspace by building API endpoints for retrieving job state and agent outputs, implementing the supervisor commit phase, finalizing audit trail logging, and implementing conflict resolution and missing information handling.

## Requirements from Roadmap
- Build endpoints for retrieving job state and agent outputs for the frontend Dashboard
- Implement the "Commit Phase" in the Supervisor (writing approved changes via MCP)
- Finalize the audit trail logging mechanism in Firestore
- Implement conflict resolution and missing information handling

## Boundaries & Decisions (from STATE.md)
- Use Hono framework for HTTP gateway
- Use Zod for environment validation
- Use tsx for development mode
- Use Application Default Credentials (ADC) for Firebase on GCP
- Multi-stage Docker build with Alpine base for minimal image size
- Workload Identity Federation for GitHub Actions authentication
- Centralize agent lifecycle transitions in `BaseAgentHandler`
- Use transaction-based claim checks in agent worker
- Wrap extraction output in strict array container schemas
- Standardize empty transcript/no-match behavior to return `[]`
- Use strict schema-bound object generation for notes/comms outputs
- Start agent worker at app boot together with supervisor

## Implementation Plan

### 1. API Endpoints for Job State & Agent Outputs
Create endpoints to retrieve:
- Job status and metadata
- Individual agent outputs (calendar, task, notes, comms)
- All conflicts and missing information
- Pending approvals

#### 1.1 GET /api/v1/job/{jobId}
Returns complete job state including:
- Job metadata (status, timestamps, user info)
- Parsed transcript context
- All agent results with their outputs, conflicts, and traces
- Overall conflict summary
- Approval status

#### 1.2 GET /api/v1/job/{jobId}/agents/{agentName}
Returns specific agent output with:
- Agent status (pending, running, done, error)
- Agent trace/logs
- Agent output data
- Conflicts detected by this agent
- Tool calls made

#### 1.3 GET /api/v1/job/{jobId}/conflicts
Returns aggregated conflicts from all agents:
- Calendar conflicts
- Missing task owners
- Other resolution-needed items
- Prioritized by severity

### 2. Supervisor Commit Phase Implementation
Modify the orchestrator to handle the commit phase after user approval:

#### 2.1 Enhanced Orchestrator.commit() Method
- Accept approved data from frontend
- Validate approved data against schemas
- Convert dry-run IDs to actual MCP tool calls (dry_run=false)
- Execute actual Google Workspace API commits
- Log all committed actions to audit trail
- Update job status to "committed"

#### 2.2 Atomic Commit Operations
- Commit all approved changes in a single transaction where possible
- Rollback on any failure
- Detailed error reporting per agent/type

#### 2.3 Audit Trail Integration
- Log each MCP tool call with input/output
- Record user approval decision
- Track timestamps for all commit operations
- Link audit entries to job ID

### 3. Finalized Audit Trail Logging
Enhance existing audit logging to capture complete workflow:

#### 3.1 Enhanced Audit Schema
- job_id: Reference to originating job
- event_type: Agent action (create_event, create_task, etc.)
- agent: Which agent performed the action
- tool_called: Specific MCP tool name
- tool_input: Parameters sent to MCP
- tool_output: Response from MCP
- timestamp: When action occurred
- user_id: Who initiated/approved the action
- approval_status: pending/approved/rejected

#### 3.2 Audit Logging Points
- Agent dry-run executions (for transparency)
- User approval/rejection decisions
- Actual MCP commit operations
- Conflict detection and resolution
- Job lifecycle transitions

### 4. Conflict Resolution & Missing Information Handling
Build systems to surface and handle resolution requirements:

#### 4.1 Conflict Detection Enhancement
- Improve calendar conflict detection with detailed overlap info
- Enhance missing owner detection with suggested assignees
- Add semantic conflict detection (similar events/tasks)
- Provide resolution options with clear descriptions

#### 4.2 Resolution Workflow
- Surface conflicts in approval UI with clear options
- Allow users to:
  - Keep proposed (ignore conflict)
  - Reschedule proposed (modify time/participants)
  - Skip (don't create this item)
  - Assign to me (for missing owners)
  - Leave unassigned (for missing owners)
  - Skip (for missing owners)

#### 4.3 Resolution Tracking
- Store user resolution choices in Firestore
- Apply resolutions during commit phase
- Log resolution decisions to audit trail
- Prevent re-surfacing of resolved conflicts

### 5. Frontend Dashboard Integration Points
Define data contracts for frontend consumption:

#### 5.1 Data Structures for Dashboard
Job state should provide:
- Summary cards for each agent (status, output preview)
- Conflict banners with actionable items
- Approval controls per section
- Edit capabilities for agent outputs
- Visual indicators for dry-run vs committed state

#### 5.2 Real-time Updates
- Use Firestore listeners for live updates
- Server-Sent Events for status streaming
- Optimistic UI updates for approval actions
- Loading states for long-running operations

#### 5.3 Approval Workflow UI
- Section-by-section review (calendar, tasks, notes, comms)
- Inline editing of agent outputs
- Conflict resolution dialogs
- Approve all / reject all buttons
- Detailed view of what will be committed

## Technical Implementation Details

### Backend Changes

#### 1. Hono Router Updates (`backend/src/routes.ts`)
- Add GET routes for job retrieval
- Add GET routes for agent-specific data
- Add GET routes for conflict information
- Keep existing POST /process and POST /approve routes

#### 2. Orchestrator Enhancements (`backend/src/agent/orchestrator.ts`)
- Enhanced commit method with validation
- Dry-run to live conversion logic
- Transactional commit operations
- Enhanced audit logging integration

#### 3. Firestore Schema Updates (`backend/src/db/firestore.ts`)
- Add approvals subcollection or fields
- Add resolution tracking fields
- Enhance audit log structure
- Add indexes for query performance

#### 4. Middleware & Validation
- Add Zod validation schemas for API inputs/outputs
- Add authentication middleware (building on existing auth)
- Add rate limiting for approve endpoints
- Add input sanitization

### File Structure
```
backend/
├── src/
│   ├── agent/
│   │   └── orchestrator.ts          # Enhanced with commit logic
│   ├── routes/
│   │   ├── job.router.ts            # New job retrieval endpoints
│   │   ├── agent.router.ts          # New agent-specific endpoints
│   │   ├── conflict.router.ts       # New conflict endpoints
│   │   └── index.ts                 # Route aggregation
│   ├── db/
│   │   └── firestore.ts             # Enhanced audit logging
│   ├── middleware/
│   │   ├── validation.ts            # Zod validation middleware
│   │   └── auth.ts                  # Auth middleware
│   └── types/
│       └── api.ts                   # API response/types definitions
```

### Dependencies to Add
- None required - using existing Hono, Zod, Firebase/Admin SDK

### Testing Strategy
1. Unit tests for new API endpoints
2. Integration tests for approval workflow
3. End-to-end tests simulating user approval/rejection
4. Conflict resolution scenario tests
5. Audit trail verification tests

### Acceptance Criteria
- [ ] Users can retrieve job state and agent outputs via API
- [ ] Supervisor correctly commits approved changes to Google Workspace
- [ ] Audit trail logs all actions from dry-run to commit
- [ ] Conflicts and missing information are surfaced with resolution options
- [ ] Frontend can display agent outputs and enable approval workflow
- [ ] No changes are made to Google Workspace without explicit user approval
- [ ] All existing agent functionality remains intact
- [ ] Error handling is robust with proper rollback mechanisms

## Tasks Breakdown

### Week 1: API Endpoints & Data Retrieval
1. Design API response schemas with Zod
2. Implement GET /api/v1/job/{jobId} endpoint
3. Implement GET /api/v1/job/{jobId}/agents/{agentName} endpoint
4. Implement GET /api/v1/job/{jobId}/conflicts endpoint
5. Add Firestore query optimizations
6. Write unit tests for all new endpoints
7. Test with existing job data from completed phases

### Week 2: Supervisor Commit Phase
1. Enhance orchestrator.commit() method with validation
2. Implement dry-run to live MCP conversion
3. Add transactional commit operations
4. Integrate detailed audit logging
5. Add error handling and rollback mechanisms
6. Write unit tests for commit logic
7. Test end-to-end approval flow with mock MCP

### Week 3: Conflict Resolution & Audit Trail
1. Enhance conflict detection in agents
2. Build conflict resolution data structures
3. Implement resolution tracking in Firestore
4. Finalize audit trail schema and logging
5. Add audit logging for all workflow points
6. Write integration tests for conflict scenarios
7. Test audit trail completeness

### Week 4: Integration & Polish
1. Verify all boundaries and decisions are followed
2. Performance test API endpoints
3. Security review of approval workflow
4. Documentation updates
5. Final verification against acceptance criteria
6. Prepare for Phase 6 transition

## Risks & Mitigations

### Risk 1: Inconsistent State During Commit
- Mitigation: Use Firestore transactions where possible
- Mitigation: Implement rollback mechanisms for partial failures
- Mitigation: Detailed logging for debugging

### Risk 2: Performance Degradation from Additional Queries
- Mitigation: Add appropriate Firestore indexes
- Mitigation: Implement caching for frequently accessed data
- Mitigation: Optimize query patterns

### Risk 3: Complexity in Conflict Resolution UI
- Mitigation: Keep resolution options simple and clear
- Mitigation: Provide good default options
- Mitigation: Allow users to skip complex resolutions

### Risk 4: Audit Trail Storage Growth
- Mitigation: Implement log rotation/archive strategy
- Mitigation: Only log essential information
- Mitigation: Allow configuration of audit verbosity

## References
- [Roadmap.md](../ROADMAP.md) - Phase 5 requirements
- [STATE.md](../STATE.md) - Current state and boundaries/decisions
- [05-approval-workflow-CONTEXT.md](05-approval-workflow-CONTEXT.md) - Phase context
- [MEETINGMIND_BLUEPRINT.md](../../../MEETINGMIND_BLUEPRINT.md) - System architecture
- Existing agent implementations in backend/ (from blueprint)
