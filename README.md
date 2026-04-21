# Workspace

## Overview

Enterprise Knowledge Graph-Augmented Retrieval (KG-RAG) Q&A application. A full-stack AI-powered knowledge platform with RBAC, hybrid retrieval, and real-time streaming AI responses.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React + Vite, TailwindCSS, Recharts, Wouter
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **AI**: Gemini (via Replit AI Integrations), with Llama fallback routing
- **Auth**: JWT (jsonwebtoken + crypto)
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

## Architecture

### Artifacts
- `artifacts/kg-rag-app` — React + Vite frontend (port assigned by Replit, base path `/`)
- `artifacts/api-server` — Express API server (port 8080, base path `/api`)

### Libraries
- `lib/api-spec` — OpenAPI spec + Orval codegen config
- `lib/api-client-react` — Generated React Query hooks
- `lib/api-zod` — Generated Zod validation schemas
- `lib/db` — Drizzle ORM schema + database client
- `lib/integrations-gemini-ai` — Replit Gemini AI integration

### Database Schema
- `users` — Users with roles (Executive, Junior_Dev) and hashed passwords
- `conversations` — Chat conversations per user
- `messages` — Messages with JSON sources and model tracking
- `document_citations` — Citation tracking per message for analytics

### RBAC
- **Executive** role: access to all 5 documents including financial and strategic reports
- **Junior_Dev** role: access to 3 technical documents only (microservices, AI/ML, onboarding)

### KG-RAG Pipeline
- In-memory knowledge base with 5 sample enterprise documents
- Vector-like search using TF-IDF term matching
- Graph expansion using entity co-occurrence analysis
- Sources returned as structured citations with relevance scores
- Real Gemini AI responses via Replit AI Integrations (no API key needed)

### Demo Users
- `ceo_alice` / `SecurePass123` — Executive role (all documents)
- `dev_bob` / `DevPass456` — Junior_Dev role (technical docs only)

## Features
- JWT authentication with RBAC
- ChatGPT-like chat interface with SSE streaming
- Model toggle (Gemini 3.1 Pro / Local Llama 7B with Gemini fallback)
- Source citations rendered as cards below AI responses
- Document library filtered by user role
- Analytics dashboard with Recharts charts
- Per-user query statistics

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
