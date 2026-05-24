# JournalRadar

## What It Is
JournalRadar is a free, filterable search engine for 30,000+ Scopus-indexed academic journals. It helps researchers find the right journal to publish in — filtering on APC cost, quartile ranking, subject area, publishing model, and acceptance time. Built and deployed live at [journal-radar frontend on Vercel](https://frontend-omega-green-75.vercel.app).

## The Problem It Solves
Researchers waste hours searching for suitable journals. They need to check APC fees, quartile rankings, scope fit, and submission timelines across dozens of publishers. JournalRadar consolidates 30,000+ Scopus journals into one searchable, filterable interface with AI-powered features.

## Key Features
- **Full-text search** — websearch mode across title, publisher, ISSN, subject area, OpenAlex topics
- **AI Abstract Matcher** — paste abstract → ranked top-10 journals by semantic similarity (pgvector + OpenAI embeddings)
- **Scope Fit Analysis** — Claude evaluates how well your abstract fits a specific journal's scope
- **Curated Lists** — 10 expert-curated collections (CS Q1, free OA, fast acceptance, Indian researchers, etc.)
- **Journal Comparison** — side-by-side comparison of up to 3 journals
- **Similar Journals** — "Journals like this" via vector embeddings
- **Community Reports** — crowdsourced acceptance timelines from researchers
- **Submission Tracker** — track paper journey from submit → decision
- **Currency Toggle** — USD / INR (₹83.5 fixed rate)
- **CSV Export** — download filtered results

## Technical Architecture

### Frontend (Next.js 16 + Vercel)
- App Router, React 19, TypeScript
- Tailwind CSS 4 + shadcn/ui (base-ui variant)
- 40+ custom React components
- Google Sign-In via Supabase Auth

### Backend API (FastAPI + Railway)
- `/match` — semantic journal search via OpenAI embeddings
- `/scope-fit` — Claude Haiku scope analysis with caching
- `/scope-fit-multi` — concurrent scope fit for up to 5 journals
- `/similar/{id}` — vector similarity search
- `/autocomplete` — journal name suggestions
- Rate limiting via slowapi

### Database (Supabase + pgvector)
- PostgreSQL 15 with pgvector extension
- Full-text search with pg_trgm
- 9 core tables: journals, quartile_history, acceptance_reports, bookmarks, submissions, curated_lists, scope_fit_cache, etc.
- Row-level security (RLS)

### Data Pipeline (Python 3.11 — 17 scripts)
- Sources: Scimago, DOAJ, OpenAlex, Elsevier/Springer PDFs
- Embeddings: text-embedding-3-small (1536-dim vectors)
- Annual automated refresh via GitHub Actions + Railway cron

### AI Layer
- **OpenAI** — text-embedding-3-small for semantic search, gpt-4o-mini for subject classification
- **Anthropic Claude** — Haiku for scope fit analysis with intelligent caching

## Stack
- **Frontend**: Next.js 16, React 19, TypeScript, Tailwind 4, shadcn/ui
- **API**: FastAPI, Python 3.11, uvicorn
- **Database**: Supabase (PostgreSQL + pgvector + Auth)
- **AI**: OpenAI API, Anthropic Claude API
- **Hosting**: Vercel (frontend) + Railway (API)
- **Data**: pandas, supabase-py, requests, httpx

## Current Status
Live and deployed. 30,000+ journals indexed with embeddings. All AI features (abstract matching, scope fit) operational. Annual data refresh pipeline automated.
