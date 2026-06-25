'use client';
import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';

const clusters = [
  {
    category: 'LLM Application Engineering',
    color: '#ff6b35',
    skills: ['Agentic RAG', 'Hybrid Retrieval', 'Tool Use', 'Prompt Systems', 'Structured Outputs', 'Human-in-the-Loop', 'LLM Safety', 'RAGAS-style Evals', 'LangSmith Tracing'],
  },
  {
    category: 'Agent Orchestration',
    color: '#1463ff',
    skills: ['LangGraph', 'LangChain', 'Planner Agents', 'Feedback Routing', 'State Machines', 'SSE Streaming', 'Retry Loops', 'Guardrails', 'Workflow Design'],
  },
  {
    category: 'Data + ML Systems',
    color: '#00b894',
    skills: ['Python', 'FastAPI', 'Spark SQL', 'Databricks', 'SQLGlot', 'XGBoost', 'LightGBM', 'Embeddings', 'pgvector', 'Supabase'],
  },
  {
    category: 'Production Platform',
    color: '#00b894',
    skills: ['Railway', 'Vercel', 'Docker', 'AWS ECS', 'Azure DevOps', 'GitHub API', 'SQLite Audit Logs', 'Cost Tracking', 'Latency Dashboards'],
  },
];

export default function Skills() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-80px' });

  return (
    <section id="skills" className="section-padding" ref={ref}>
      <div className="section-container">
        <motion.div initial={{ opacity: 0, y: 40 }} animate={isInView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.7 }} className="text-center mb-12">
          <p className="section-label">AI Engineering Stack</p>
          <h2 className="section-title">What I can own end to end</h2>
          <div className="divider mx-auto" />
        </motion.div>

        <div className="grid md:grid-cols-2 gap-5">
          {clusters.map((cluster, i) => (
            <motion.div key={cluster.category} initial={{ opacity: 0, y: 40 }} animate={isInView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.6, delay: i * 0.1 }} className="card-base" style={{ padding: '24px' }}>
              <div className="flex items-center gap-2 mb-5">
                <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: cluster.color, boxShadow: `0 0 8px ${cluster.color}80`, flexShrink: 0 }} />
                <h3 style={{ fontFamily: "'DM Mono', monospace", fontSize: '0.75rem', fontWeight: 500, color: cluster.color, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                  {cluster.category}
                </h3>
              </div>

              <div className="flex flex-wrap gap-2">
                {cluster.skills.map((skill, j) => (
                  <motion.span key={skill} className="skill-pill" initial={{ opacity: 0, scale: 0.9 }} animate={isInView ? { opacity: 1, scale: 1 } : {}} transition={{ delay: i * 0.1 + j * 0.04, duration: 0.3 }}>
                    {skill}
                  </motion.span>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

