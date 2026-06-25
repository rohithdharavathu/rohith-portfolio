# NLP to SQL to Databricks Job Automation Platform

## What It Is
An AI-powered analytics automation platform that converts plain-English business questions into safe, human-reviewed Spark SQL and scheduled Databricks jobs.

It is not just a SQL generator. It automates the full workflow that normally needs a data engineer: understanding a request, finding the right tables, generating safe SQL, validating it, previewing results, creating a Databricks notebook, and scheduling a repeatable job.

**Live app**: [frontend-omega-green-75.vercel.app](https://frontend-omega-green-75.vercel.app)
**Dashboard**: [frontend-omega-green-75.vercel.app/dashboard](https://frontend-omega-green-75.vercel.app/dashboard)
**Backend**: [nl2db-api-production.up.railway.app](https://nl2db-api-production.up.railway.app)
**GitHub**: [github.com/rohithdharavathu/nl2db](https://github.com/rohithdharavathu/nl2db)

## Problem Solved
Business users often need recurring analytics, campaign datasets, customer cohorts, or operational reports. These requests usually depend on data engineers to identify tables, validate joins, write SQL, run samples, create notebooks, configure schedules, and preserve auditability.

This project reduces that manual loop by letting users express intent in natural language while keeping data-engineering safeguards in place.

## Core Flow
1. User enters a plain-English business question.
2. Query rewrite agent extracts structured intent.
3. Knowledge base retrieves table metadata, glossary terms, examples, and verified SQL blocks.
4. Planner agent creates a plan or composition plan.
5. SQL generator or deterministic composer creates Spark SQL.
6. AST and sqlglot safety validators check the SQL.
7. User reviews SQL, assumptions, matched blocks, and planner summary.
8. User approves, edits, or regenerates with feedback.
9. System runs a sample query on Databricks.
10. User reviews results.
11. User provides job name, schedule, output table, and notebook path.
12. System creates or updates a Databricks notebook and scheduled job.
13. Audit logs and observability metrics are stored.

## Architecture

### Frontend
- React 18
- Vite
- CodeMirror SQL editor
- Recharts dashboard charts
- Dusk glassmorphic UI
- SQL review, result review, job config, KB manager, and observability screens

### Backend
- Python 3.11
- FastAPI
- LangGraph
- Anthropic SDK
- OpenAI embeddings
- Databricks MCP gateway
- SQLite audit/session storage
- Supabase KB persistence
- Chroma fallback/local vector store

### Data and AI Layer
- Query rewrite agent
- Planner agent
- SQL generator agent
- Feedback classifier
- Hybrid composition engine
- Verified SQL block library
- SQL safety validator
- AST structure checker
- Audit and usage tracking

### Deployment
- Frontend on Vercel
- Backend on Railway
- Supabase for KB storage
- Databricks for SQL execution, notebook import, and job scheduling

## Hybrid Composition Upgrade
The system was upgraded from a simple flat SQL generator to a hybrid composition engine.

Instead of asking the LLM to invent all SQL, verified institutional SQL blocks are stored in the KB and retrieved based on intent. The LLM selects blocks and generates only the flexible business logic CTEs. A deterministic composer assembles the final Spark SQL.

This prevents hallucinated enterprise logic such as:
- FINNESS source filters
- max MIS date guards
- 9999-12-31 current-record conventions
- join keys
- sanctioned write schemas
- campaign staging conventions

Verified plumbing stays in the KB. The LLM handles user-specific logic such as date windows, segment rules, filters, aggregations, and distribution logic.

## Safety Layer
The validator blocks destructive operations including DROP, DELETE, UPDATE, INSERT, TRUNCATE, ALTER, MERGE, and unsafe CREATE/REPLACE.

It warns on risky patterns such as SELECT *, PII columns, missing partition filters, risky table access, and dangerous columns.

For hybrid composition, sanctioned write targets can allow CREATE OR REPLACE TABLE only when the target is explicitly verified and matches the allowed schema.

## Knowledge Base
The KB stores:
- Table metadata
- Column meanings
- Glossary terms
- NL-to-SQL examples
- Verified SQL blocks
- Join hints
- Warnings
- PII/dangerous columns
- Common query patterns
- Business synonyms

Supabase is active for KB persistence. Chroma remains available as a local fallback.

## Observability
The dashboard tracks:
- LLM calls
- Token usage
- Cost estimates
- Latency by agent
- LangSmith trace visibility
- RAGAS/evaluation scores
- Time-series views
- Recent sessions and traces

## Skills Demonstrated
- LLM application architecture
- Agent orchestration with LangGraph
- Human-in-the-loop AI workflows
- SQL generation and validation
- RAG/knowledge base design
- Databricks automation
- MCP integration
- Supabase integration
- FastAPI backend development
- React/Vite frontend development
- Railway and Vercel deployment
- Observability and evaluation design
- Enterprise-ready AI safety patterns

## Resume Line
Built and deployed an AI-powered NLP-to-SQL Databricks automation platform using LangGraph, FastAPI, React, Supabase, MCP, and Claude, enabling human-reviewed SQL generation, safe execution, scheduled job creation, and observability across the full workflow.
