export interface KnowledgeDocument {
  id: string;
  title: string;
  category: string;
  roleRequired: "Executive" | "Junior_Dev" | "all";
  content: string;
  summary: string;
  tags: string[];
  entities: Array<{ name: string; type: string }>;
  relations: Array<{ subject: string; predicate: string; object: string }>;
}

export const knowledgeBase: KnowledgeDocument[] = [
  {
    id: "doc-001",
    title: "Q3 2025 Financial Performance Report",
    category: "Financial",
    roleRequired: "Executive",
    summary: "Comprehensive overview of Q3 2025 revenue, EBITDA, and YoY growth across all business units.",
    content: `Q3 2025 Financial Performance Report

Revenue Summary:
Total revenue for Q3 2025 reached $847M, representing a 23% year-over-year growth. Product revenue accounted for $612M while services contributed $235M.

EBITDA Performance:
EBITDA margin improved to 31.4%, up from 28.1% in Q3 2024. This improvement was driven by operational efficiencies in the cloud infrastructure division and reduced customer acquisition costs.

Business Unit Breakdown:
- Enterprise Solutions: $423M (+31% YoY)
- SMB Products: $187M (+14% YoY)
- Professional Services: $167M (+22% YoY)
- Data & Analytics: $70M (+45% YoY)

Cash Position:
The company holds $2.1B in cash and short-term investments with a net debt position of $340M. Free cash flow for the quarter was $198M.

Guidance Update:
Management is raising full-year 2025 guidance to $3.2B-$3.3B in total revenue, reflecting confidence in Q4 pipeline strength. EBITDA guidance is raised to 30-32% margin.`,
    tags: ["financial", "Q3 2025", "revenue", "EBITDA", "guidance"],
    entities: [
      { name: "Q3 2025", type: "TimePeriod" },
      { name: "$847M", type: "Revenue" },
      { name: "Enterprise Solutions", type: "BusinessUnit" },
      { name: "EBITDA", type: "FinancialMetric" },
    ],
    relations: [
      { subject: "Q3 2025 Revenue", predicate: "grew_by", object: "23% YoY" },
      { subject: "Enterprise Solutions", predicate: "generated", object: "$423M" },
      { subject: "EBITDA margin", predicate: "improved_to", object: "31.4%" },
    ],
  },
  {
    id: "doc-002",
    title: "Board Strategic Initiative: Project Horizon 2026",
    category: "Strategy",
    roleRequired: "Executive",
    summary: "Confidential board-level strategic roadmap for market expansion and M&A pipeline in 2026.",
    content: `Project Horizon 2026 — Board Strategic Initiative (CONFIDENTIAL)

Overview:
Project Horizon represents the company's three-year strategic transformation plan aimed at doubling ARR from $3.2B to $6.4B by end of 2028.

Strategic Pillars:
1. Market Expansion — Target APAC and LATAM enterprise markets with dedicated GTM teams. Budget allocation: $120M over 24 months.
2. M&A Pipeline — Active evaluation of 3 acquisition targets in AI/ML infrastructure space. Combined deal value estimated $800M-$1.2B.
3. Platform Consolidation — Migrate 4 legacy product lines into unified cloud platform. Projected cost savings: $45M annually by 2027.
4. Talent Investment — Hire 2,400 net new employees with focus on AI engineering and enterprise sales.

M&A Targets (Codename):
- Target Alpha: AI inference optimization company. Valuation $350M. Due diligence Phase 2.
- Target Beta: Edge computing startup. Valuation $180M. Initial discussions.
- Target Gamma: Data governance SaaS. Valuation $650M. Board review pending.

Risk Factors:
Macroeconomic uncertainty, competitive pressure from hyperscalers, regulatory scrutiny in EU markets.`,
    tags: ["strategy", "M&A", "2026", "board", "confidential", "expansion"],
    entities: [
      { name: "Project Horizon", type: "Initiative" },
      { name: "APAC", type: "Market" },
      { name: "Target Alpha", type: "Acquisition" },
      { name: "ARR", type: "FinancialMetric" },
    ],
    relations: [
      { subject: "Project Horizon", predicate: "targets", object: "double ARR by 2028" },
      { subject: "APAC expansion", predicate: "requires", object: "$120M budget" },
      { subject: "Target Alpha", predicate: "in", object: "Phase 2 due diligence" },
    ],
  },
  {
    id: "doc-003",
    title: "Microservices Architecture Standards v2.1",
    category: "Technical",
    roleRequired: "all",
    summary: "Engineering standards for microservices design, API contracts, and service mesh configuration.",
    content: `Microservices Architecture Standards v2.1

Service Design Principles:
1. Single Responsibility: Each service owns exactly one bounded context
2. API-First: All service contracts defined in OpenAPI 3.1 before implementation
3. Event-Driven: Use Kafka for async communication between services
4. Idempotency: All mutation endpoints must be idempotent using request IDs

Service Mesh Configuration:
We use Istio for service-to-service communication. All inter-service calls are authenticated via mTLS. Circuit breakers are configured at 50% error rate threshold with 10s recovery window.

Database Per Service:
Each microservice owns its own PostgreSQL database. Cross-service data access is via published APIs only. Shared databases are prohibited.

Observability Stack:
- Distributed tracing: Jaeger with OpenTelemetry instrumentation
- Metrics: Prometheus + Grafana dashboards
- Logging: Structured JSON via pino, aggregated in Datadog
- Error tracking: Sentry with 100% sampling for errors, 1% for transactions

Deployment Standards:
All services deploy via ArgoCD GitOps. Container images must pass Trivy security scanning. Blue-green deployments are mandatory for customer-facing services.

API Versioning:
URL-based versioning (/v1/, /v2/). Breaking changes require a new major version. Deprecation period: 6 months minimum.`,
    tags: ["microservices", "architecture", "API", "Kafka", "Istio", "standards"],
    entities: [
      { name: "Istio", type: "Technology" },
      { name: "Kafka", type: "Technology" },
      { name: "OpenAPI 3.1", type: "Standard" },
      { name: "Jaeger", type: "Tool" },
    ],
    relations: [
      { subject: "Microservices", predicate: "use", object: "Kafka for async" },
      { subject: "Service mesh", predicate: "implements", object: "Istio" },
      { subject: "Observability", predicate: "uses", object: "Jaeger + Prometheus" },
    ],
  },
  {
    id: "doc-004",
    title: "AI/ML Platform Engineering Guide",
    category: "Technical",
    roleRequired: "all",
    summary: "Internal guide for building, deploying, and operating ML models on the company's AI platform.",
    content: `AI/ML Platform Engineering Guide

Platform Overview:
Our AI platform is built on Kubernetes with GPU node pools (NVIDIA A100 and H100). Model training uses Ray distributed computing framework. Model serving uses Triton Inference Server for optimal GPU utilization.

Model Registry:
All production models are stored in MLflow Model Registry with full lineage tracking. Models must pass: accuracy benchmarks, latency SLOs (<100ms p99), fairness audits, and security scans before promotion to production.

Training Infrastructure:
- GPU clusters: 48x A100 80GB (training), 16x H100 (fine-tuning)
- Distributed training: PyTorch DDP + Ray Train
- Experiment tracking: MLflow
- Data versioning: DVC with S3 backend

LLM Integration Standards:
For LLM-powered features, use the company's internal LLM gateway (api.internal/llm/v1) which provides:
- Rate limiting per team (default: 100k tokens/day)
- Cost attribution per request
- Automatic fallback between model providers
- PII detection and filtering

RAG Architecture:
Knowledge retrieval pipelines must follow the approved architecture:
1. Document ingestion with chunking (512 tokens, 50-token overlap)
2. Embedding generation via text-embedding-3-large
3. Vector storage in Pinecone or Weaviate
4. Hybrid search: dense + sparse (BM25)
5. Re-ranking with cross-encoder models

Responsible AI Requirements:
All ML features require: bias testing report, explainability assessment, privacy impact analysis, and ethics board sign-off for customer-facing features.`,
    tags: ["AI", "ML", "LLM", "RAG", "Kubernetes", "Triton", "engineering"],
    entities: [
      { name: "Ray", type: "Framework" },
      { name: "MLflow", type: "Tool" },
      { name: "Triton Inference Server", type: "Technology" },
      { name: "Pinecone", type: "VectorDB" },
    ],
    relations: [
      { subject: "AI Platform", predicate: "uses", object: "Kubernetes with GPU nodes" },
      { subject: "LLM features", predicate: "route_through", object: "Internal LLM gateway" },
      { subject: "RAG pipelines", predicate: "use", object: "Pinecone or Weaviate" },
    ],
  },
  {
    id: "doc-005",
    title: "Developer Onboarding Handbook",
    category: "Engineering",
    roleRequired: "all",
    summary: "Step-by-step guide for new engineers joining the platform team, covering tools, processes, and culture.",
    content: `Developer Onboarding Handbook

Welcome to the Engineering Team!

Development Environment Setup:
1. Install required tools: Docker Desktop, kubectl, Helm, Node.js 22 LTS, Python 3.12, Go 1.23
2. Clone the monorepo: git clone git@github.com:company/platform.git
3. Run: make setup-dev — installs all dependencies and configures local Kubernetes cluster (kind)
4. Configure AWS CLI: aws configure sso --profile company-dev

Code Review Process:
- All PRs require 2 approvals from senior engineers
- Use conventional commits: feat/fix/chore/docs/refactor
- PR description must include: problem statement, solution approach, testing steps, rollback plan
- Branch naming: {type}/{ticket-id}-{brief-description}

Testing Standards:
- Unit test coverage: minimum 80%
- Integration tests required for all API endpoints
- E2E tests for critical user journeys
- Performance tests for any endpoint expected to handle >1000 req/s

Incident Response:
- SEV1 (total outage): Page on-call immediately, bridge call within 5 min
- SEV2 (degraded): Notify #incidents Slack channel, fix within 4 hours
- SEV3 (minor): File ticket, fix within 2 business days
- Post-mortems required for all SEV1 and SEV2 incidents

Team Norms:
- Core hours: 10am-4pm PT
- Async-first culture: prefer written communication
- RFC required for architectural changes affecting >1 service
- Pair programming encouraged for complex features`,
    tags: ["onboarding", "development", "process", "testing", "incident-response"],
    entities: [
      { name: "Docker Desktop", type: "Tool" },
      { name: "Kubernetes", type: "Infrastructure" },
      { name: "Node.js 22", type: "Runtime" },
      { name: "AWS CLI", type: "Tool" },
    ],
    relations: [
      { subject: "PRs", predicate: "require", object: "2 senior engineer approvals" },
      { subject: "SEV1 incidents", predicate: "require", object: "post-mortem" },
      { subject: "Unit tests", predicate: "minimum", object: "80% coverage" },
    ],
  },
];

export function getDocumentsForRole(role: string): KnowledgeDocument[] {
  return knowledgeBase.filter(
    (doc) => doc.roleRequired === "all" || doc.roleRequired === role
  );
}

export function searchDocuments(query: string, role: string): Array<{ doc: KnowledgeDocument; score: number; excerpt: string }> {
  const accessibleDocs = getDocumentsForRole(role);
  const queryLower = query.toLowerCase();
  const queryTerms = queryLower.split(/\s+/).filter((t) => t.length > 2);

  const results = accessibleDocs
    .map((doc) => {
      const searchText = `${doc.title} ${doc.summary} ${doc.content} ${doc.tags.join(" ")}`.toLowerCase();
      let score = 0;

      for (const term of queryTerms) {
        const occurrences = (searchText.match(new RegExp(term, "g")) || []).length;
        score += occurrences;
        if (doc.title.toLowerCase().includes(term)) score += 5;
        if (doc.tags.some((t) => t.toLowerCase().includes(term))) score += 3;
        if (doc.summary.toLowerCase().includes(term)) score += 2;
      }

      const contentIdx = doc.content.toLowerCase().indexOf(queryTerms[0] || queryLower);
      const excerpt = contentIdx >= 0
        ? doc.content.substring(Math.max(0, contentIdx - 50), contentIdx + 200).trim()
        : doc.summary;

      return { doc, score, excerpt };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  return results;
}

export function graphExpansion(query: string, role: string, initialDocs: string[]): Array<{ doc: KnowledgeDocument; score: number; excerpt: string }> {
  const accessibleDocs = getDocumentsForRole(role);
  const queryLower = query.toLowerCase();
  const queryTerms = queryLower.split(/\s+/).filter((t) => t.length > 2);

  const seedDocs = accessibleDocs.filter((d) => initialDocs.includes(d.id));
  const seedEntities = new Set(seedDocs.flatMap((d) => d.entities.map((e) => e.name.toLowerCase())));

  const expansionResults = accessibleDocs
    .filter((d) => !initialDocs.includes(d.id))
    .map((doc) => {
      let score = 0;
      const entityOverlap = doc.entities.filter((e) => seedEntities.has(e.name.toLowerCase())).length;
      score += entityOverlap * 4;

      for (const term of queryTerms) {
        const searchText = `${doc.title} ${doc.content}`.toLowerCase();
        if (searchText.includes(term)) score += 2;
      }

      const excerpt = doc.summary;
      return { doc, score, excerpt };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 2);

  return expansionResults;
}
