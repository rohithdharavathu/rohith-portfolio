'use client';
import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import AgentPanel from '@/components/agent/AgentPanel';
import { useAgent } from '@/components/agent/AgentContext';

const SUGGESTED = [
  'What AI engineering problems has Rohith solved?',
  'Explain the Databricks automation platform.',
  'How does Rohith design reliable LLM systems?',
];

export default function AgentSection() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-80px' });
  const { openAgent } = useAgent();

  return (
    <section id="agent" className="section-padding" ref={ref}>
      <div className="section-container">
        <motion.div initial={{ opacity: 0, y: 32 }} animate={isInView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.6 }} className="text-center mb-4">
          <p className="section-label">AI Engineering Context</p>
          <h2 className="section-title">Ask about architecture, tradeoffs, and production readiness.</h2>
          <p style={{ color: '#536173', fontFamily: "'Inter', sans-serif", maxWidth: '620px', margin: '0 auto 2rem', fontSize: '1rem', lineHeight: 1.6 }}>
            The assistant is grounded in my projects, experience, and technical memory. Use it like a recruiter screen for AI engineering depth.
          </p>
          <div className="divider mx-auto" />
        </motion.div>

        <div className="flex flex-col lg:flex-row gap-8 items-start justify-center mt-10">
          <motion.div initial={{ opacity: 0, x: -24 }} animate={isInView ? { opacity: 1, x: 0 } : {}} transition={{ duration: 0.5, delay: 0.2 }} className="flex flex-col gap-3 lg:w-64 w-full">
            <p style={{ fontFamily: "'DM Mono', monospace", fontSize: '0.72rem', color: '#536173', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.25rem' }}>
              Try asking:
            </p>
            {SUGGESTED.map((q) => (
              <button
                key={q}
                className="text-left px-4 py-3 rounded-xl text-sm transition-all duration-200"
                style={{ background: 'rgba(20,99,255,0.06)', border: '1px solid rgba(20,99,255,0.18)', color: '#536173', fontFamily: "'Inter', sans-serif", cursor: 'pointer', lineHeight: 1.4 }}
                onClick={() => openAgent(q)}
                onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(20,99,255,0.12)'; e.currentTarget.style.borderColor = 'rgba(20,99,255,0.35)'; e.currentTarget.style.color = '#07111f'; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(20,99,255,0.06)'; e.currentTarget.style.borderColor = 'rgba(20,99,255,0.18)'; e.currentTarget.style.color = '#536173'; }}
              >
                &ldquo;{q}&rdquo;
              </button>
            ))}

            <div className="mt-4 p-3 rounded-xl" style={{ background: 'rgba(0,184,148,0.05)', border: '1px solid rgba(0,184,148,0.15)' }}>
              <p style={{ fontSize: '0.72rem', color: '#536173', fontFamily: "'DM Mono', monospace", lineHeight: 1.5 }}>
                Built around routed knowledge, guardrails, and streaming responses - the same patterns I use in larger AI systems.
              </p>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 24 }} animate={isInView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.6, delay: 0.15 }} className="flex-1 flex justify-center">
            <AgentPanel />
          </motion.div>
        </div>
      </div>
    </section>
  );
}

