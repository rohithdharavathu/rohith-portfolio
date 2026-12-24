# Rohith Dharavathu — Resume

## Contact
- Email: rohith.dharavathu.112@gmail.com
- Phone: +91-97058 16112
- LinkedIn: linkedin.com/in/rohith-dharavathu
- GitHub: github.com/rohithdharavathu
- Location: Bengaluru, India
- Patent: IN 202541062271

## Target Role
AI Engineer / LLM Systems Engineer focused on production LLM applications, agentic workflows, RAG systems, Databricks automation, and observable AI platforms.

## Education
**B.Tech, Computer Science Engineering (AI Specialisation)**
Amrita Vishwa Vidyapeetham
2020 – 2024

## Work Experience

### HDFC Bank — Data Scientist
*January 2026 – Present | Bengaluru, India*
Digital Journeys & WhatsApp Banking team.

- Built XGBoost/LightGBM propensity scoring models over 10M+ monthly active users across 44 behavioral segments, powering WhatsApp nudge campaigns with a 3–4% customer interaction rate lift
- Engineered end-to-end campaign automation pipeline (Axiom API + SQL + Databricks), eliminating 2 hrs of daily manual processing — saving 500+ engineering hours/year
- Built an AI-powered NLP-to-SQL-to-Databricks automation POC with human SQL review, safe Spark SQL validation, Databricks sample execution, notebook generation, scheduled job creation, and audit logs
- Integrated LLM-assisted content generation (Claude API) for personalised nudge copy; deployed Power BI dashboards tracking 20+ KPIs for product heads and analytics leadership

**Stack**: Python · SQL · XGBoost · LightGBM · Databricks · Claude API · Power BI · Axiom API

### Trianz — Software Product Engineer (AI/ML)
*September 2024 – December 2025 | Bengaluru, India*

- Architected Adaptive LMS: production multi-agent AI system with LangChain orchestration on AWS ECS + Azure DevOps CI/CD — closed-loop agentic pipeline (Planner → Retriever → Assessor)
- Built agentic RAG pipeline retrieving learner proficiency from database, updating knowledge graph dynamically — personalised content routing reduced course completion cycles by 35%
- Recognised as top internal AI innovation across engineering org; first end-to-end production agentic LLM system shipped at Trianz

**Stack**: Python · LangChain · AWS ECS · Azure DevOps · Docker · FastAPI · LangGraph

## Projects

**JournalRadar** — AI-Powered Academic Journal Discovery Platform · [frontend-omega-green-75.vercel.app](https://frontend-omega-green-75.vercel.app) · Live
Production semantic search over 30,000+ Scopus-indexed journals. Natural language queries mapped to ranked matches via OpenAI text-embedding-3-small + pgvector cosine similarity — $0.10 total embedding cost at scale. Scope Fit Checker (Claude API): pastes abstract against journal aims, returns Strong/Moderate/Weak fit with editorial guidance; results cached in Supabase. Full-stack: Next.js 14 + shadcn/ui (Vercel) → FastAPI (Railway) → Supabase PostgreSQL; multi-source data pipeline: Scimago, DOAJ, OpenAlex, APC files from Elsevier/Springer/MDPI/IEEE/Wiley.

**CodeSage AI** — GitHub-Native Codebase Intelligence System · [github.com/rohithdharavathu/Codesage-test](https://github.com/rohithdharavathu/Codesage-test) · Live
Designed UDIR (Uncertainty-Driven Iterative Retrieval): novel agentic RAG where LLM self-tags uncertain spans via XML → triggers targeted BM25 retrieval for knowledge gaps only → iterates to convergence; no fine-tuning or logprob access required; differentiates from FLARE, Self-RAG, IRCoT. tree-sitter AST → pgvector semantic index → NetworkX knowledge graph; LangGraph multi-agent (Planner, Retriever, Analyzer, PR Review) with FastAPI + SSE streaming.

**NLP to SQL to Databricks Job Automation Platform** - AI-Powered Analytics Automation - [frontend-omega-green-75.vercel.app](https://frontend-omega-green-75.vercel.app) - Live
Built and deployed an AI-powered NLP-to-SQL Databricks automation platform using LangGraph, FastAPI, React/Vite, Supabase, Databricks MCP, sqlglot, and Claude. Converts business questions into human-reviewed Spark SQL, runs Databricks samples, creates notebooks and scheduled jobs, and tracks auditability, latency, cost, traces, and eval paths. Designed a hybrid composition engine that combines verified enterprise SQL blocks with LLM-generated business logic to reduce hallucinated joins, filters, and write targets.

**PaperForge** — AI arXiv paper intelligence pipeline: ingest/decompose/implement/graph/teardown/ship. Generates verified PyTorch, concept knowledge graph, deployment risk register. LangGraph + Modal + Claude.

## Publications & Patent

1. **Detection of Mental Illness from Social Media Text** — IEEE ICCCNT 2024, IIT Mandi [IEEE Xplore]
2. **An Empirical Comparative Study of ML Algorithms for Telugu News Classification** — ICACECS 2023, Atlantis Press (part of Springer Nature)
3. **A Comparative Study of TTS Models and Vocoder Combinations for High-Quality Synthesized Speech** — IEEE ICECA 2023 [IEEE Xplore]
4. **Patent**: DevOps Automation using NLP & GenAI — Indian Application No. 202541062271, Filed Jun 2025

## Technical Skills

**AI / LLM Systems**: RAG, Agentic AI, Multi-Agent Orchestration, LLM Fine-tuning (LoRA, QLoRA), Semantic Search, Propensity Modeling, NLP, Prompt Engineering, Knowledge Graphs, Vector Search

**Frameworks**: LangChain, LangGraph, FastAPI, Next.js 14, Hugging Face (PEFT, Transformers), Scikit-learn, XGBoost, LightGBM, NetworkX

**LLMs & APIs**: Claude (Anthropic API), GPT-4o, OpenAI Embeddings (text-embedding-3-small), Llama 3, Gemini

**Vector / Databases**: pgvector, Supabase, ChromaDB, FAISS, PostgreSQL, Databricks, DuckDB

**Cloud & DevOps**: AWS (ECS, EC2, S3), Vercel, Railway, Azure DevOps, Docker, Git

**Languages & Tools**: Python, SQL, Power BI, LangSmith, tree-sitter, D3.js
