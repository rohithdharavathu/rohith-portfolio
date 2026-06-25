'use client';
import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';

const layers = [
  { k: '01', title: 'Model behavior', body: 'Prompt systems, structured outputs, retry paths, and failure-aware routing.' },
  { k: '02', title: 'Knowledge layer', body: 'Verified SQL blocks, table metadata, examples, glossary, BM25/vector retrieval.' },
  { k: '03', title: 'Execution boundary', body: 'SQLGlot validation, Databricks MCP calls, notebooks, scheduled jobs, audit logs.' },
  { k: '04', title: 'Product trust', body: 'Human approvals, result review, observability, cost traces, fallback paths.' },
];

const facts = [
  ['10M+', 'monthly users touched by ML workflows'],
  ['44', 'behavioral segments modeled'],
  ['3', 'IEEE/Springer publications'],
  ['1', 'filed GenAI patent'],
];

export default function About() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-80px' });

  return (
    <section id="about" className="section-padding" ref={ref}>
      <div className="section-container">
        <div className="grid lg:grid-cols-[0.9fr_1.1fr] gap-8 lg:gap-10 items-start">
          <motion.div initial={{ opacity: 0, y: 28 }} animate={isInView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.6 }} className="lg:sticky lg:top-24">
            <p className="section-label">Operating Profile</p>
            <h2 className="section-title" style={{ maxWidth: 540 }}>I work where LLM output meets real execution.</h2>
            <p style={{ color: '#536173', lineHeight: 1.8, maxWidth: 540 }}>
              My strongest surface is the space between model reasoning and production constraints: schema ambiguity, review workflows, data contracts, tool calls, deployment, latency, cost, and observability.
            </p>

            <div className="grid grid-cols-2 gap-3 mt-7">
              {facts.map(([value, label], i) => (
                <motion.div key={label} initial={{ opacity: 0, y: 16 }} animate={isInView ? { opacity: 1, y: 0 } : {}} transition={{ delay: 0.15 + i * 0.07 }} className="card-base" style={{ padding: '18px 16px' }}>
                  <p className="gradient-text" style={{ fontSize: '1.9rem', fontWeight: 900, fontFamily: "'Bricolage Grotesque', sans-serif", lineHeight: 1 }}>{value}</p>
                  <p style={{ color: '#536173', fontFamily: "'DM Mono', monospace", fontSize: '0.68rem', lineHeight: 1.45, marginTop: 8 }}>{label}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>

          <div className="grid gap-4">
            {layers.map((layer, i) => {
              const active = i === 2;
              const accent = active ? '#ff6b35' : ['#1463ff', '#00b894', '#ff6b35', '#6d5dfc'][i];
              return (
                <motion.div key={layer.title} initial={{ opacity: 0, x: 28 }} animate={isInView ? { opacity: 1, x: 0 } : {}} transition={{ duration: 0.5, delay: i * 0.1 }} className="card-base" style={{ padding: '22px', display: 'grid', gridTemplateColumns: '76px 1fr', gap: 18, alignItems: 'start' }}>
                  <div style={{ fontFamily: "'DM Mono', monospace", color: accent, border: `1px solid ${accent}33`, background: `${accent}10`, borderRadius: 18, padding: '13px 0', textAlign: 'center', fontWeight: 800 }}>
                    {layer.k}
                  </div>
                  <div>
                    <h3 style={{ fontSize: '1.22rem', marginBottom: 8, color: '#07111f' }}>{layer.title}</h3>
                    <p style={{ color: '#536173', lineHeight: 1.7 }}>{layer.body}</p>
                  </div>
                </motion.div>
              );
            })}

            <motion.div initial={{ opacity: 0, y: 20 }} animate={isInView ? { opacity: 1, y: 0 } : {}} transition={{ delay: 0.48 }} style={{ padding: '24px', border: '1px solid rgba(0,184,148,0.22)', background: 'linear-gradient(135deg, rgba(0,184,148,0.1), rgba(20,99,255,0.055))', borderRadius: 28, boxShadow: '0 22px 70px rgba(31,48,71,0.1)' }}>
              <p style={{ color: '#00b894', fontFamily: "'DM Mono', monospace", fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>role signal</p>
              <p style={{ color: '#07111f', fontWeight: 800, fontSize: '1.08rem', lineHeight: 1.55 }}>I do not position myself as a prompt-only builder. I want to own the AI system surface: planning, retrieval, backend APIs, safety gates, evaluations, and production behavior.</p>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}

