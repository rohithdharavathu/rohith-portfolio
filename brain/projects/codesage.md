# CodeSage AI

## What It Is
CodeSage AI is a GitHub-native codebase intelligence system. It goes beyond standard RAG by treating code structurally and introducing UDIR — a novel agentic retrieval algorithm.

**Live**: [github.com/rohithdharavathu/Codesage-test](https://github.com/rohithdharavathu/Codesage-test)

## The Problem It Solves
Existing code AI tools treat code as plain text. They work for autocomplete but fail at architectural understanding, cross-file impact analysis, and knowledge-gap-aware reasoning. CodeSage is designed for questions like:
- "What functions call this method?"
- "If I change this data structure, what breaks?"
- "Explain how the authentication flow works across these five files."

## Technical Architecture

### UDIR — Uncertainty-Driven Iterative Retrieval (Novel Algorithm)
UDIR differentiates CodeSage from FLARE, Self-RAG, and IRCoT:
- LLM self-tags uncertain spans in its own output using XML markers
- Only those tagged spans trigger targeted BM25 retrieval — not the full query
- Retrieved context fills knowledge gaps iteratively until convergence
- No fine-tuning or logprob access required
- Result: surgical, minimal-context retrieval that scales to large codebases

### Code Knowledge Graph
- **tree-sitter** AST parsing across multiple languages
- **pgvector** semantic index over code entities
- **NetworkX** knowledge graph: nodes = functions/classes/modules, edges = calls/imports/extends
- Rebuilt on analysis or incrementally updated on git changes

### LangGraph Multi-Agent System
Four specialised agents in a stateful LangGraph workflow:
- **Planner** — understands query, plans retrieval strategy
- **Retriever** — traverses knowledge graph + BM25 for gap filling
- **Analyzer** — synthesises retrieved context into structured findings
- **PR Review** — reviews code diffs against knowledge graph context

### API & Streaming
- **FastAPI** backend with SSE (Server-Sent Events) streaming
- Real-time output from LangGraph workflow nodes

## Stack
- **Python** — core engine
- **tree-sitter** — AST parsing (Python, JS, TypeScript, Go, Rust)
- **pgvector** — semantic index
- **NetworkX** — knowledge graph
- **LangGraph** — multi-agent orchestration
- **FastAPI + SSE** — streaming API
- **Claude API** — LLM for all agent reasoning
- **GitHub API** — repository access

## Why UDIR Matters
Standard RAG retrieves based on query similarity. UDIR retrieves based on what the LLM *doesn't know yet* — making retrieval targeted and iterative. This is meaningfully different from retrieve-then-read patterns.
