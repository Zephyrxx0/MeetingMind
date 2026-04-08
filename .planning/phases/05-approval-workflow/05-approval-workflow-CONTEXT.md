# Phase 5: Approval Workflow & UI Integration Context

## Vision
Ensure human-in-the-loop review before committing changes to Google Workspace. Build a system where users can review agent outputs and approve/reject changes before they are applied to Google Workspace.

## Essential Features
1. API endpoints for retrieving job state and agent outputs (Calendar, Task, Notes, Comms agents)
2. Supervisor "Commit Phase" that writes approved changes via MCP to Google Workspace
3. Finalized audit trail logging in Firestore
4. Conflict resolution and missing information handling
5. Frontend Dashboard integration for viewing and approving agent outputs

## Boundaries
- Do not modify Google Workspace data without explicit user approval
- Do not bypass the approval workflow for any agent outputs
- Maintain existing agent framework and supervisor architecture
- Keep Firestore schema consistent with existing jobs/agents/collections
- Preserve MCP tool abstractions created in phase 2

## Essential Questions
1. How should the approval workflow integrate with the existing job processing pipeline?
2. What data structures are needed to store pending approvals in Firestore?
3. How should the supervisor detect and handle approved vs pending changes?
4. What UI components are needed for the Dashboard to display agent outputs?
5. How should conflicts between agent outputs be presented to users?

## User Decisions (Locked)
- Use Hono framework for HTTP gateway (from STATE.md)
- Use Zod for environment validation (from STATE.md)
- Use tsx for development mode (from STATE.md)
- Use Application Default Credentials (ADC) for Firebase on GCP (from STATE.md)
- Multi-stage Docker build with Alpine base for minimal image size (from STATE.md)
- Workload Identity Federation for GitHub Actions authentication (from STATE.md)
- Centralize agent lifecycle transitions in `BaseAgentHandler` (from STATE.md)
- Use transaction-based claim checks in agent worker (from STATE.md)
- Wrap extraction output in strict array container schemas (from STATE.md)
- Standardize empty transcript/no-match behavior to return `[]` (from STATE.md)
- Use strict schema-bound object generation for notes/comms outputs (from STATE.md)
- Start agent worker at app boot together with supervisor (from STATE.md)

## Deferred Ideas
- Advanced analytics dashboard for agent performance
- Bulk approval/rejection capabilities
- Automated conflict resolution algorithms
- Email notifications for pending approvals
- Integration with Slack/Teams for approval workflows

## the agent's Discretion
- Specific API endpoint design and routing
- Firestore document structure for pending approvals
- Supervisor implementation details for commit phase
- Error handling and retry logic for MCP operations
- Frontend integration approach (if building UI components)
- Logging level and format for audit trail