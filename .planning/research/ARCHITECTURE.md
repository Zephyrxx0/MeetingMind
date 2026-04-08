# Architecture Patterns

**Domain:** Multi-agent AI orchestration system with Google Workspace integrations  
**Researched:** 2026-04-08

## Recommended Architecture

### High-Level Component Structure

```
┌─────────────────────────────────────────────┐
│           HTTP Gateway (Hono)                │
│         POST /api/v1/process                 │
└─────────────────┬───────────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────────┐
│       VOLTAGENT SUPERVISOR RUNTIME          │
│  • Manages agent lifecycle and communication │
│  • Provides workflow engine                  │
│  • Handles guardrails and observability      │
└──┬──────────────┬──────────────┬──────────┬─┘
   │              │              │          │
   ▼              ▼              ▼          ▼
┌──────┐   ┌──────┐   ┌──────┐   ┌──────────┐
│CALEN-│   │TASK  │   │NOTES │   │COMMS     │
│DAR   │   │AGENT │   │AGENT │   │AGENT     │
│AGENT │   │      │   │      │   │          │
│      │   │      │   │      │   │          │
│GCal  │   │GTasks│   │GDocs │   │Gmail     │
│MCP   │   │MCP   │   │MCP   │   │MCP       │
└──┬───┘   └──┬───┘   └──┬───┘   └────┬─────┘
   │          │          │          │
   └──────────┴──────────┴──────────┘
                  │
                  ▼
┌─────────────────────────────────────────────┐
│         FIRESTORE (State & Audit Trail)     │
│  • jobs/{id} - Job metadata and status       │
│  • jobs/{id}/agents/{name} - Agent outputs   │
│  • audit_log/{id} - Immutable action log     │
└─────────────────┬───────────────────────────┘
                  │
                  ▼
           ┌─────────────────┐
           │ User Dashboard  │
           │ (Next.js/React) │
           └─────────────────┘
```

### Component Boundaries

| Component | Responsibility | Communicates With |
|-----------|---------------|-------------------|
| HTTP Gateway | Receive incoming requests, validate input, spawn jobs | VoltAgent Supervisor, User Dashboard |
| VoltAgent Supervisor | Orchestrate agent execution, manage workflows, handle state persistence | All sub-agents, Firestore, HTTP Gateway |
| Calendar Agent | Create calendar events based on parsed transcript | VoltAgent Supervisor, Firestore, Google Workspace MCP |
| Task Agent | Create tasks from action items | VoltAgent Supervisor, Firestore, Google Workspace MCP |
| Notes Agent | Generate structured meeting notes/document | VoltAgent Supervisor, Firestore, Google Workspace MCP |
| Comms Agent | Draft follow-up communications | VoltAgent Supervisor, Firestore, Google Workspace MCP |
| Firestore | Persistent storage for job state, agent outputs, audit trail | All components via VoltAgent Supervisor |
| User Dashboard | Display job status, agent outputs, enable approval workflow | HTTP Gateway, Firestore |

### Data Flow

1. **Job Initiation**: User submits transcript via HTTP Gateway → Gateway validates and creates job record in Firestore → Spawns VoltAgent supervisor flow
2. **Agent Orchestration**: Supervisor initializes all agents as "pending" in Firestore → Executes all agents concurrently via VoltAgent's concurrency primitives
3. **Agent Processing**: Each agent:
   - Reads job context from Firestore
   - Processes transcript using LLM (Gemini via @ai-sdk/google)
   - Uses MCP client (@modelcontextprotocol/sdk) to communicate with @alanxchen/google-workspace-mcp server
   - Writes results and status back to Firestore
   - Updates supervisor with progress via Firestore listeners
4. **State Synchronization**: VoltAgent supervisor monitors Firestore for agent completion → Aggregates results → Updates job status to "awaiting_approval"
5. **User Review**: Dashboard polls Firestore for job status → Displays agent outputs → User approves/edits → Submits via HTTP Gateway
6. **Commit Phase**: Supervisor reads approved data → Commits to real Google Workspace APIs via MCP (dry_run=false) → Logs commits to audit trail → Updates job to "committed"

### Patterns to Follow

#### Pattern 1: Supervisor-Worker Agent Coordination
**What:** Central supervisor manages lifecycle of specialized worker agents, handles concurrency and state synchronization  
**When:** Building multi-agent systems where agents need to work in parallel on related tasks  
**Example:**
```typescript
import { VoltAgent, Agent } from "@voltagent/core";

// Define specialized agents
const calendarAgent = new Agent({
  name: "calendar",
  instructions: "Create calendar events from meeting transcript",
  tools: [calendarTool],
});

const taskAgent = new Agent({
  name: "task",
  instructions: "Create tasks from action items",
  tools: [taskTool],
});

// Initialize VoltAgent with supervisor runtime
new VoltAgent({
  agents: {
    calendar: calendarAgent,
    task: taskAgent,
    // ... other agents
  },
  // Supervisor handles concurrent execution and state management
});
```

#### Pattern 2: MCP Tool Abstraction Layer
**What:** Encapsulate MCP client interactions behind domain-specific tool functions with proper error handling and validation  
**When:** Integrating with external services via MCP to ensure consistency and testability  
**Example:**
```typescript
import { McpClient } from "@modelcontextprotocol/sdk";
import { z } from "zod";

interface CalendarEventParams {
  title: string;
  start: string; // ISO datetime
  end: string; // ISO datetime
  attendees: string[];
  description?: string;
}

const calendarEventSchema = z.object({
  title: z.string(),
  start: z.string().datetime(),
  end: z.string().datetime(),
  attendees: z.array(z.string().email()),
  description: z.string().optional(),
});

class CalendarTools {
  constructor(private mcpClient: McpClient) {}

  async createEvent(params: CalendarEventParams): Promise<any> {
    // Validate input
    const validated = calendarEventSchema.parse(params);
    
    // Call MCP tool
    return await this.mcpClient.callTool("calendar.createEvent", {
      summary: validated.title,
      start: { dateTime: validated.start },
      end: { dateTime: validated.end },
      attendees: validated.attendees.map(email => ({ email })),
      description: validated.description ?? "",
    });
  }
}
```

#### Pattern 3: Firestore-Based State Management with Real-Time Listeners
**What:** Use Firestore as the source of truth for job state, leveraging real-time listeners for UI updates and agent coordination  
**When:** Building systems that require persistent state with real-time synchronization across components  
**Example:**
```typescript
import { getFirestore, doc, setDoc, onSnapshot } from "firebase/firestore";

const db = getFirestore();

// Update agent status
async function updateAgentStatus(
  jobId: string, 
  agentName: string, 
  status: string, 
  data: Record<string, any> = {}
) {
  const agentRef = doc(db, "jobs", jobId, "agents", agentName);
  await setDoc(agentRef, {
    status,
    data,
    updatedAt: new Date()
  }, { merge: true });
}

// Listen for agent status changes
function listenToAgentStatus(
  jobId: string,
  agentName: string,
  callback: (status: string, data: any) => void
) {
  const agentRef = doc(db, "jobs", jobId, "agents", agentName);
  return onSnapshot(agentRef, (doc) => {
    if (doc.exists()) {
      const data = doc.data();
      callback(data.status, data.data);
    }
  });
}
```

### Anti-Patterns to Avoid

#### Anti-Pattern 1: Tight Coupling Between Agents and MCP Clients
**What:** Agents directly instantiate and manage MCP client connections  
**Why bad:** Creates duplication of connection logic, makes testing difficult, and prevents centralized error handling/retry logic  
**Instead:** Inject MCP client instances via dependency injection or use a singleton service layer

#### Anti-Pattern 2: In-Memory State Persistence
**What:** Storing job state and agent outputs only in application memory  
**Why bad:** Loses all state on process restart, prevents horizontal scaling, and eliminates audit capabilities  
**Instead:** Use Firebase Firestore for durable, scalable state management with built-in real-time listeners

#### Anti-Pattern 3: Synchronous Agent Execution
**What:** Waiting for each agent to complete before starting the next  
**Why bad:** Defeats the purpose of multi-agent parallelism, increases total processing time unnecessarily  
**Instead:** Use VoltAgent's concurrency primitives or Promise.all() to execute agents in parallel

#### Anti-Pattern 4: Bypassing Human Approval for External Commits
**What:** Committing agent outputs directly to Google Workspace APIs without user review  
**Why bad:** Risks creating incorrect calendar events, sending erroneous emails, or creating unwanted documents  
**Instead:** Implement mandatory approval workflow where users review and edit agent outputs before external commits

### Scalability Considerations

| Concern | At 100 users | At 10K users | At 1M users |
|---------|--------------|--------------|-------------|
| **Agent Concurrency** | VoltAgent's built-in concurrency handles load | May need to tune concurrency limits | Consider horizontal scaling of supervisor instances |
| **Firestore Reads/Writes** | Well within free tier limits | Monitor usage, consider indexing strategies | May require sharding or denormalization for hot paths |
| **HTTP Gateway Requests** | Single instance sufficient | Consider load balancing and autoscaling | Need regional distribution and caching strategies |
| **MCP Server Connections** | Minimal overhead | Connection pooling becomes important | May require MCP server scaling or caching layer |
| **Audit Log Growth** | Manageable size | Requires retention policies and archiving | Needs automated log aggregation and cold storage |

### Sources

- VoltAgent documentation: https://voltagent.dev/docs/agents/overview/
- Model Context Protocol specification: https://modelcontextprotocol.io/specification
- Firebase Firestore best practices: https://firebase.google.com/docs/firestore/best-practices
- Hono web framework: https://hono.dev/