# Technology Stack

**Project:** MeetingMind Orchestration Stack (Node.js/TypeScript Variant)
**Researched:** 2026-04-08

## Recommended Stack

### Core Framework
| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| VoltAgent (@voltagent/core) | 2.6.14 | Multi-agent orchestration framework | Production-ready TypeScript framework with built-in MCP support, workflow engine, supervisor pattern, and extensive tool integrations. Actively maintained with 7.3K stars and weekly downloads. Provides guardrails, memory, RAG, and voice capabilities essential for reliable multi-agent systems. |
| @modelcontextprotocol/sdk | 1.29.0 | MCP client/server implementation | Official TypeScript SDK from Anthropic for Model Context Protocol. Enables standardized integration with Google Workspace MCP servers. 28M+ weekly downloads, MIT licensed, actively maintained. |

### Database
| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| Firebase Firestore | Node.js SDK v11.x | Document database | Serverless, real-time listeners, automatic scaling, and seamless integration with Google Cloud. Matches the original blueprint's choice while providing Node.js-native SDK. |
| Firebase Admin SDK | Node.js SDK v12.x | Backend services | Full access to Firebase services including Firestore, Auth, and Cloud Functions. Essential for server-side operations. |

### Infrastructure
| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| Google Cloud Run | Latest | Deployment platform | Fully managed, serverless containers that scale to zero. Perfect for API backends with spontaneous traffic patterns. Integrates natively with Firestore and other Google Cloud services. |
| Docker | Latest | Containerization | Standard for packaging and deploying Node.js applications consistently across environments. |
| GitHub Actions | Latest | CI/CD | Automated testing, building, and deployment pipelines. Tight integration with Google Cloud for seamless deployment to Cloud Run. |

### Supporting Libraries
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| Hono | 4.6.0 | Web framework | Lightweight, fast alternative to Express for building APIs. Built-in middleware system and excellent performance. Used in VoltAgent examples. |
| Zod | 3.23.0 | Schema validation | Required peer dependency for @modelcontextprotocol/sdk. Essential for validating MCP tool inputs/outputs and agent communication contracts. |
| @ai-sdk/google | 0.0.13 | LLM provider | Unified interface for Google's Gemini models via Vercel AI SDK. Enables easy switching between providers. |
| firebase-admin | 12.5.0 | Firebase backend | Full administrative access to Firebase services for server operations. |
| firebase | 11.0.0 | Firebase client | Client-side Firebase integration for frontend applications. |
| zod | 3.23.0 | Schema validation | Data validation for MCP tools, agent inputs/outputs, and API requests. |
| @alanxchen/google-workspace-mcp | 2.0.1 | Google Workspace MCP server | Unified MCP server for Gmail, Calendar, Drive, Docs, Sheets, Slides, and People APIs. Provides 45 tools across all Google Workspace services with OAuth token caching. |

## Alternatives Considered

| Category | Recommended | Alternative | Why Not |
|----------|-------------|-------------|---------|
| Agent Framework | VoltAgent | network-ai | VoltAgent has more mature ecosystem (7.3K vs 38 stars), built-in MCP support, workflow engine, and production features like guardrails and observability. network-ai is newer and less battle-tested. |
| Agent Framework | VoltAgent | AutoGen (JS) | AutoGen JS bindings are less mature than Python version. VoltAgent provides better TypeScript experience and native MCP integration. |
| MCP SDK | @modelcontextprotocol/sdk | MCP-Use | Official SDK has 28M+ weekly downloads vs MCP-Use's smaller community. Official SDK ensures compatibility with all MCP servers. |
| Web Framework | Hono | Express.js | Hono offers better performance, smaller bundle size, and modern middleware design. Express.js is legacy for new TypeScript projects. |
| Deployment | Cloud Run | AWS Lambda | Better integration with Google Workspace MCP and Firestore when staying within Google Cloud ecosystem. Avoids cross-cloud complexity. |
| Database | Firestore | PostgreSQL | Firestore provides automatic scaling, real-time updates, and zero ops overhead ideal for agent systems. PostgreSQL requires more management overhead. |

## Installation

\`\`\`bash
# Core dependencies
npm install @voltagent/core @modelcontextprotocol/sdk zod

# Firebase/Firestore
npm install firebase firebase-admin

# Web framework (Hono)
npm install hono

# LLM providers
npm install @ai-sdk/google

# Google Workspace MCP
npm install @alanxchen/google-workspace-mcp

# Dev dependencies
npm install -D typescript @types/node tsx vitest

# Firebase CLI for deployment
npm install -g firebase-tools
\`\`\`

## Sources

- VoltAgent documentation: https://voltagent.dev/
- @modelcontextprotocol/sdk: https://www.npmjs.com/package/@modelcontextprotocol/sdk v1.29.0 (8 days ago)
- Firebase Node.js SDK: https://www.npmjs.com/package/firebase v11.0.0
- Google Cloud Run: https://cloud.google.com/run
- Hono web framework: https://hono.dev/
- @alanxchen/google-workspace-mcp: https://www.npmjs.com/package/@alanxchen/google-workspace-mcp v2.0.1 (2 months ago)