# Portfolio AI Assistant

## What It Is
A lightweight AI representative embedded in Rohith's portfolio. It answers professional questions about his projects, skills, experience, and AI engineering work using routed markdown knowledge files.

## Architecture
- Next.js frontend with an interactive chat panel
- FastAPI backend with Server-Sent Events streaming
- Claude-based routing and answer generation
- Markdown knowledge files as the source of truth
- Guardrails for rate limiting and prompt-injection attempts

## Why It Exists
The assistant is a recruiter-facing interface over Rohith's technical memory. It helps users ask targeted questions about AI systems he has built: Databricks automation, CodeSage, JournalRadar, PaperForge, HDFC work, and Trianz agentic learning.

## Stack
Next.js, React, TypeScript, FastAPI, Python, Anthropic SDK, GitHub API, Vercel, Railway.
