'use client';
import { motion, useInView } from 'framer-motion';
import { Download, ExternalLink, FileText, Fingerprint, ScanLine, ShieldCheck } from 'lucide-react';
import { useRef } from 'react';
import { useAgent } from '@/components/agent/AgentContext';

const checks = [
  { icon: ShieldCheck, label: 'Safety', body: 'SQL blockers, approval gates, risky-pattern warnings' },
  { icon: ScanLine, label: 'Systems', body: 'LangGraph, retrieval, MCP execution, observability' },
  { icon: Fingerprint, label: 'Proof', body: 'HDFC scale, Databricks automation, CodeSage, JournalRadar' },
];

const packet = [
  ['target', 'AI Engineer / LLM Systems Engineer'],
  ['surface', 'LLM apps, data automation, backend systems'],
  ['flagship', 'NLP to SQL to Databricks Job Automation'],
  ['style', 'Own prompt-to-production behavior'],
];

export default function ResumeDownload() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-80px' });
  const { openAgent } = useAgent();

  return (
    <section id="resume" ref={ref} style={{ padding: '2rem 0 6rem' }}>
      <div className="section-container">
        <motion.div initial={{ opacity: 0, y: 26 }} animate={isInView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.55 }} className="candidate-strip">
          <div className="candidate-watermark">RESUME</div>
          <div className="relative grid lg:grid-cols-[0.94fr_1.06fr] gap-8" style={{ padding: '30px' }}>
            <div>
              <div className="inline-flex items-center gap-2 mb-5" style={{ color: '#ff6b35', fontFamily: "'DM Mono', monospace", fontSize: '0.72rem', letterSpacing: '0.12em', textTransform: 'uppercase', fontWeight: 800 }}>
                <FileText size={14} /> candidate packet
              </div>
              <h2 style={{ fontSize: 'clamp(2.35rem, 5vw, 5rem)', letterSpacing: '-0.055em', lineHeight: 0.9, maxWidth: 760 }}>
                Resume for the scan. Systems for the signal.
              </h2>
              <p style={{ color: '#536173', maxWidth: 640, marginTop: 18, lineHeight: 1.75 }}>
                Download the resume, then use the portfolio and AI assistant to drill into architecture decisions, failure modes, evaluation thinking, and role fit for AI engineering.
              </p>

              <div className="flex flex-wrap gap-3 mt-8">
                <a href="/rohith_resume.pdf" download className="btn-primary"><Download size={16} /> Download resume</a>
                <a href="/rohith_resume.pdf" target="_blank" rel="noopener noreferrer" className="btn-secondary"><ExternalLink size={16} /> Open resume</a>
                <button onClick={() => openAgent('Give me a recruiter-style summary of Rohith for an AI Engineer role.')} className="btn-secondary">Ask fit summary</button>
              </div>
            </div>

            <div className="grid gap-4">
              <div className="resume-index-card">
                <div style={{ padding: '13px 15px', borderBottom: '1px solid rgba(7,17,31,0.1)', color: '#07111f', fontFamily: "'DM Mono', monospace", fontSize: '0.75rem', fontWeight: 800 }}>resume.index</div>
                <div style={{ padding: 15, display: 'grid', gap: 10 }}>
                  {packet.map(([k, v], i) => (
                    <motion.div key={k} initial={{ opacity: 0, x: 18 }} animate={isInView ? { opacity: 1, x: 0 } : {}} transition={{ delay: 0.18 + i * 0.08 }} className="grid grid-cols-[92px_1fr] sm:grid-cols-[118px_1fr] gap-3" style={{ fontFamily: "'DM Mono', monospace", fontSize: '0.75rem' }}>
                      <span style={{ color: '#7a8796' }}>{k}</span>
                      <span style={{ color: '#07111f', fontWeight: 800 }}>{v}</span>
                    </motion.div>
                  ))}
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-3">
                {checks.map((item, i) => {
                  const Icon = item.icon;
                  return (
                    <motion.div key={item.label} initial={{ opacity: 0, y: 16 }} animate={isInView ? { opacity: 1, y: 0 } : {}} transition={{ delay: 0.28 + i * 0.08 }} className="resume-proof-card">
                      <div className="flex items-center gap-2" style={{ color: '#07111f', fontWeight: 800 }}><Icon size={15} /> {item.label}</div>
                      <p style={{ color: '#536173', fontSize: '0.82rem', lineHeight: 1.55, marginTop: 8 }}>{item.body}</p>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

