# PaperForge

## What It Is
PaperForge is an AI-powered intelligence layer for ML/AI research papers. Drop an arXiv link, get a fully verified, production-ready analysis: parsed architecture, executable PyTorch code, concept lineage graph, first-principles teardown, and deployment feasibility report. What used to take 12 hours takes 12 minutes.

## The Problem It Solves
The ML research firehose runs at ~500 papers/day. Senior practitioners spend 8–24 hours on a single paper — half typing tensor shapes into notebooks, the other half discovering the reference implementation never existed. PaperForge replaces that ritual with a structured 6-stage pipeline.

## The Six Stages

1. **INGEST** — PDF and LaTeX → structured JSON (GROBID, NOUGAT). Equations, pseudocode, figures, tables, citations extracted and indexed.
2. **DECOMPOSE** — Parallel agents extract knowledge into ArchitectureJSON: problem statement, method, novelty, recipe, citations (LangGraph, Claude Sonnet).
3. **IMPLEMENT** — Generated PyTorch runs inside a Modal sandbox. Shapes, parameter counts, forward pass all verified.
4. **GRAPH** — Each paper grows a concept graph. Edges encode INHERITS, IMPROVES, CONTRADICTS, REQUIRES (pgvector, Neo4j).
5. **TEARDOWN** — First-principles analysis per design choice: why this approach? What ablations exist? Which claims are hand-wavy? Reproducibility scored 0–100 (Claude Opus, eval set).
6. **SHIP** — VRAM profile, inference cost, license, missing infra, risk register. Output is decision-grade.

## Technical Architecture

### Pipeline
- Multi-agent LangGraph workflows with Claude Sonnet/Opus
- Modal cloud sandboxes for isolated PyTorch execution
- Checkpointed stages — any stage reruns without reprocessing prior ones

### Knowledge Graph
- pgvector for semantic similarity
- Neo4j for concept lineage (INHERITS, IMPROVES, CONTRADICTS edges)
- Accumulates across papers — each new paper enriches the graph

### Verification
- Shape checking, parameter count validation, forward pass execution
- Claim flagging with evidence grading
- Reproducibility score (0–100)

## Stack
- **Frontend**: Next.js 14, React 18, TypeScript, Tailwind, D3.js (visualization)
- **Pipeline**: Python, LangGraph, Modal (sandboxes), Claude API
- **Data**: GROBID, NOUGAT (PDF parsing), PyTorch
- **Database**: Supabase, pgvector, Neo4j
- **Hosting**: Vercel

## Why I Built It
The gap between "reading a paper" and "shipping it to production" is exactly where the interesting engineering is. PaperForge is my attempt to systematize that process — not just summarize papers but verify them, ground every claim, and produce decision-grade output for practitioners who need to know if something is actually worth building.

## Current Status
Beta. Landing page live. Pipeline architecture complete. Core stages (ingest, decompose, implement) functional. Expanding knowledge graph integration.
