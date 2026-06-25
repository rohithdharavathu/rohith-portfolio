'use client';
import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import ProjectCard from '@/components/ui/ProjectCard';

const projects = [
  {
    name: 'JournalRadar',
    description: 'Free search engine for 30,000+ Scopus-indexed journals. AI abstract matching via pgvector + OpenAI, scope fit analysis via Claude. Live in production.',
    longDescription: `JournalRadar solves a real problem for researchers: finding the right journal to publish in without spending hours checking APC fees, quartile rankings, scope fit, and submission timelines across dozens of publishers.

Key features: full-text search across 30,000+ Scopus journals, AI Abstract Matcher (paste abstract -> ranked top-10 by semantic similarity using pgvector + OpenAI embeddings), Scope Fit Analysis (Claude Haiku evaluates how well your abstract fits a specific journal's scope), 10 curated lists (CS Q1, free OA, fast acceptance, Indian researchers), journal comparison, similar journals via embeddings, crowdsourced acceptance timelines, and CSV export.

Built with Next.js 16 + React 19 on Vercel, FastAPI on Railway, Supabase PostgreSQL + pgvector, and a 17-script Python data pipeline that ingests from Scimago, DOAJ, OpenAlex, and publisher PDFs. Annual automated refresh via GitHub Actions.`,
    stack: ['Next.js 16', 'FastAPI', 'pgvector', 'OpenAI', 'Claude API', 'Supabase', 'Railway'],
    aiQuestion: 'Tell me about JournalRadar - how does it work?',
    github: 'https://github.com/rohithdharavathu',
    liveUrl: 'https://frontend-omega-green-75.vercel.app',
  },
  {
    name: 'PaperForge',
    description: 'AI pipeline that turns an arXiv paper into a verified, production-ready intelligence report. 12 hours -> 12 minutes.',
    longDescription: `~500 ML papers ship per day. Senior practitioners spend 8-24 hours per paper - typing tensor shapes into notebooks, discovering reference implementations never existed. PaperForge replaces that ritual with a structured 6-stage pipeline.

Stage 1 - INGEST: PDF/LaTeX -> structured JSON via GROBID and NOUGAT. Equations, pseudocode, figures, tables, citations extracted and indexed.
Stage 2 - DECOMPOSE: Parallel LangGraph agents extract problem, method, novelty, recipe, and citations into ArchitectureJSON using Claude Sonnet.
Stage 3 - IMPLEMENT: Generated PyTorch runs inside a Modal cloud sandbox. Shapes, parameter counts, and forward pass all verified.
Stage 4 - GRAPH: Each paper grows a concept graph. Edges encode INHERITS, IMPROVES, CONTRADICTS, REQUIRES relationships (pgvector + Neo4j).
Stage 5 - TEARDOWN: First-principles analysis per design choice. Which claims are hand-wavy? Reproducibility scored 0-100 by Claude Opus.
Stage 6 - SHIP: VRAM profile, inference cost, license check, missing infra, risk register. Decision-grade output.

Built with LangGraph multi-agent workflows, Modal cloud sandboxes, Claude Sonnet/Opus, Supabase + pgvector + Neo4j, and a Next.js 14 + D3.js frontend.`,
    stack: ['LangGraph', 'Modal', 'Claude API', 'Neo4j', 'pgvector', 'PyTorch', 'Next.js 14'],
    aiQuestion: 'Explain PaperForge - what are the six stages and how does it work?',
    github: 'https://github.com/rohithdharavathu',
    featured: true,
  },
  {
    name: 'CodeSage AI',
    description: 'GitHub-native codebase intelligence. Novel UDIR agentic RAG algorithm - LLM self-tags knowledge gaps, triggers targeted BM25 retrieval iteratively. LangGraph multi-agent + SSE streaming.',
    longDescription: `CodeSage AI introduces UDIR (Uncertainty-Driven Iterative Retrieval) - a novel agentic RAG algorithm that differentiates it from FLARE, Self-RAG, and IRCoT.

UDIR: LLM self-tags uncertain spans in its own output using XML markers -> only those tagged spans trigger targeted BM25 retrieval -> retrieved context fills knowledge gaps -> iterates to convergence. No fine-tuning or logprob access required.

Architecture: tree-sitter AST -> pgvector semantic index -> NetworkX knowledge graph. LangGraph multi-agent system (Planner, Retriever, Analyzer, PR Review) with FastAPI + SSE streaming. Handles cross-file dependency analysis, architectural pattern detection, and change impact analysis at scale.`,
    stack: ['Python', 'tree-sitter', 'pgvector', 'NetworkX', 'LangGraph', 'FastAPI + SSE', 'Claude API'],
    aiQuestion: 'Tell me about CodeSage AI - what is UDIR and how does it work?',
    github: 'https://github.com/rohithdharavathu/Codesage-test',
    liveUrl: 'https://github.com/rohithdharavathu/Codesage-test',
  },
  {
    name: 'NLP to SQL to Databricks',
    description: 'AI analytics automation platform that converts business questions into reviewed Spark SQL, Databricks samples, notebooks, and scheduled jobs.',
    longDescription: `Production-style POC for turning plain-English analytics requests into safe, human-reviewed Databricks automation. A user asks a business question, the system rewrites intent, retrieves table metadata and verified SQL blocks, plans the workflow, generates or composes Spark SQL, validates safety, asks for approval, runs a Databricks sample, then creates a notebook and scheduled Databricks job.

Architecture: React/Vite review UI -> FastAPI API -> LangGraph workflow -> Claude query rewriter, planner, SQL generator, and feedback classifier -> Supabase-backed knowledge base -> Databricks MCP gateway for sample execution, notebook import, and job scheduling.

Major design upgrade: hybrid composition. Verified enterprise SQL plumbing such as join keys, current-record filters, max MIS date guards, sanctioned write targets, and source-system conventions live in the KB. The LLM only generates flexible business logic like date windows, segmentation rules, filters, and output shaping.

Safety and governance: sqlglot-based validation blocks destructive SQL, human approval gates exist before execution and before scheduling, session transitions are audited, and observability dashboards track LLM usage, latency, cost estimates, traces, and eval paths.`,
    stack: ['LangGraph', 'FastAPI', 'Databricks MCP', 'Spark SQL', 'sqlglot', 'Supabase', 'React/Vite', 'Railway'],
    aiQuestion: "How does Rohith's NLP to SQL to Databricks automation platform work?",
    github: 'https://github.com/rohithdharavathu/nl2db',
    liveUrl: 'https://frontend-omega-green-75.vercel.app',
    featured: true,
  },
  {
    name: 'Agentic Learning System',
    description: 'Adaptive AI learning platform that personalizes technical upskilling paths. Personal project - won an internal hackathon when presented.',
    longDescription: `A personal project: an adaptive AI learning system that personalizes technical upskilling paths for engineers. The system uses agentic workflows to assess current skill levels, identify gaps, generate personalized learning plans, and adapt based on progress.

Built out of genuine curiosity about multi-agent systems - and ended up winning an internal hackathon when I presented it. The key insight: a single LLM call isn't intelligent; a workflow of specialized agents making decisions at each step is.`,
    stack: ['Python', 'LangChain', 'FastAPI', 'React', 'PostgreSQL'],
    aiQuestion: "Tell me about Rohith's Agentic Learning System",
    github: 'https://github.com/rohithdharavathu',
  },
];

export default function Projects() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-80px' });

  return (
    <section id="projects" className="section-padding" ref={ref}>
      <div className="section-container">
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <p className="section-label">Case Files</p>
          <h2 className="section-title">Systems that prove AI engineering depth</h2>
          <div className="divider mx-auto" />
        </motion.div>

        {/* Flagship systems */}
        <div className="grid md:grid-cols-2 gap-5 mb-5">
          {projects.filter(p => p.featured).map((project, i) => (
            <ProjectCard key={project.name} {...project} index={i} isInView={isInView} />
          ))}
        </div>

        {/* Supporting systems */}
        <div className="grid md:grid-cols-2 lg:grid-cols-2 gap-5">
          {projects.filter(p => !p.featured).map((project, i) => (
            <ProjectCard key={project.name} {...project} index={i + 2} isInView={isInView} />
          ))}
        </div>
      </div>
    </section>
  );
}

