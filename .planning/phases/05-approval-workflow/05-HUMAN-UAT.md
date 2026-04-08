# Phase 5: Approval Workflow & UI Integration UAT

## Test Scenarios

### Scenario 1: Retrieve Job Information
- **Description:** Verify that the job state can be retrieved by its ID, simulating the dashboard fetching its data.
- **Action:** 
  1. Create a job by submitting a transcript to `POST /api/v1/process`.
  2. Copy the resulting `jobId`.
  3. Call `GET /api/jobs/:jobId` and inspect the response shape.
- **Expected Result:** A 200 OK response returning a JSON object containing the `jobId`, `transcript`, and `status`.
- **Status:** ✅ Passed (Manual validation)

### Scenario 2: Retrieve Job's Agents
- **Description:** Verify that agents tied to a specific job can be retrieved via the API.
- **Action:**
  1. Call `GET /api/agents/:jobId/agents` using the `jobId` from Scenario 1.
- **Expected Result:** A 200 OK response returning an array of agent objects (calendar, task, notes, comms) showing their current execution status.
- **Status:** ⏭️ Skipped

### Scenario 3: Retrieve Specific Agent
- **Description:** Verify that an individual agent's detail can be retrieved.
- **Action:**
  1. Take one of the agent IDs from Scenario 2.
  2. Call `GET /api/agents/:agentId`.
- **Expected Result:** A 200 OK response returning the single agent's status, result, and metadata.
- **Status:** ⏭️ Skipped

---
*Testing Session Log:*
- Session Started: 2026-04-08
- Tester: User/Opencode
