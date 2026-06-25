'use client';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowDown, Braces, DatabaseZap, GitBranch, Radar, ShieldCheck, Terminal, Workflow } from 'lucide-react';
import NeuralBackground from '@/components/ui/NeuralBackground';
import { useAgent } from '@/components/agent/AgentContext';

const subtitles = ['LLM Systems Engineer', 'Agent Workflow Builder', 'Databricks Automation', 'Production RAG'];
const trace = [
  { label: 'intent', value: 'plain-English business request', icon: Terminal, accent: '#1463ff' },
  { label: 'memory', value: 'KB + verified SQL blocks', icon: Radar, accent: '#00b894' },
  { label: 'state', value: 'LangGraph approval workflow', icon: GitBranch, accent: '#6d5dfc' },
  { label: 'guard', value: 'SQLGlot safety boundary', icon: ShieldCheck, accent: '#ff6b35' },
  { label: 'ship', value: 'scheduled Databricks job', icon: Braces, accent: '#07111f' },
];

export default function Hero() {
  const [subtitleIndex, setSubtitleIndex] = useState(0);
  const { openAgent } = useAgent();

  useEffect(() => {
    const t = setInterval(() => setSubtitleIndex((i) => (i + 1) % subtitles.length), 2300);
    return () => clearInterval(t);
  }, []);

  const scrollTo = (id: string) => document.querySelector(id)?.scrollIntoView({ behavior: 'smooth' });

  return (
    <section id="hero" className="relative overflow-hidden hero-atlas" style={{ minHeight: '94vh', display: 'flex', alignItems: 'center' }}>
      <NeuralBackground />
      <div className="absolute inset-0 pointer-events-none" style={{ background: 'linear-gradient(90deg, rgba(238,243,248,0.94), rgba(247,251,255,0.72) 48%, rgba(238,243,248,0.94))' }} />
      <motion.div className="absolute pointer-events-none hidden md:block" animate={{ rotate: [0, 7, 0], y: [0, -18, 0] }} transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }} style={{ right: '-10vw', top: '8vh', width: '48vw', height: '48vw', border: '1px solid rgba(20,99,255,0.16)', borderRadius: '32% 68% 61% 39% / 46% 41% 59% 54%' }} />
      <motion.div className="absolute pointer-events-none hidden md:block" animate={{ rotate: [0, -10, 0], x: [0, 16, 0] }} transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }} style={{ left: '-12vw', bottom: '-22vh', width: '42vw', height: '42vw', border: '1px dashed rgba(255,107,53,0.22)', borderRadius: '999px' }} />

      <div className="relative z-10 section-container" style={{ paddingTop: '102px', paddingBottom: '58px' }}>
        <div className="grid lg:grid-cols-[0.92fr_1.08fr] gap-10 lg:gap-16 items-center">
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.72 }}>
            <div className="inline-flex items-center gap-2 mb-6 px-3 py-1.5" style={{ border: '1px solid rgba(20,99,255,0.18)', background: 'rgba(255,255,255,0.68)', borderRadius: '999px', color: '#07111f', fontFamily: "'DM Mono', monospace", fontSize: '0.72rem', boxShadow: '0 12px 34px rgba(31,48,71,0.08)' }}>
              <span className="pulse-dot" style={{ width: 6, height: 6 }} />
              AI engineer candidate packet live
            </div>

            <p style={{ fontFamily: "'DM Mono', monospace", color: '#1463ff', fontSize: '0.76rem', letterSpacing: '0.14em', textTransform: 'uppercase', marginBottom: '0.9rem' }}>
              Rohith Dharavathu / systems portfolio
            </p>
            <h1 className="hero-title" style={{ maxWidth: 860 }}>
              AI systems that can be inspected, corrected, and shipped.
            </h1>

            <div className="flex items-center gap-3 mt-7 mb-7" style={{ minHeight: 32 }}>
              <span style={{ color: '#ff6b35', fontFamily: "'DM Mono', monospace", fontSize: '0.85rem' }}>role.fit</span>
              <span style={{ color: '#7a8796' }}>/</span>
              <AnimatePresence mode="wait">
                <motion.span key={subtitleIndex} initial={{ opacity: 0, y: 9 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -9 }} transition={{ duration: 0.25 }} style={{ color: '#00b894', fontWeight: 800 }}>
                  {subtitles[subtitleIndex]}
                </motion.span>
              </AnimatePresence>
            </div>

            <p style={{ color: '#536173', maxWidth: 650, fontSize: '1.08rem', lineHeight: 1.75 }}>
              I build AI workflows with state, retrieval, deterministic validation, human approval, execution gateways, and observability. The point is not to call a model. The point is to make the model dependable inside messy data systems.
            </p>

            <div className="hero-actions flex flex-wrap gap-3 mt-9">
              <button onClick={() => scrollTo('#projects')} className="btn-primary">
                Inspect systems
                <ArrowDown size={15} />
              </button>
              <button onClick={() => { scrollTo('#resume'); }} className="btn-secondary">
                <DatabaseZap size={15} />
                Download resume
              </button>
              <button onClick={() => { scrollTo('#agent'); openAgent('Show me Rohith as an AI engineering candidate. Be specific about systems, evidence, and risks.'); }} className="btn-secondary">
                <Terminal size={15} />
                Query candidate
              </button>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.75, delay: 0.1 }} className="relative hero-map-panel">
            <div className="atlas-map card-base" style={{ padding: 0, overflow: 'hidden' }}>
              <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: '1px solid rgba(7,17,31,0.1)', background: 'rgba(255,255,255,0.5)' }}>
                <span style={{ fontFamily: "'DM Mono', monospace", color: '#07111f', fontSize: '0.78rem' }}>candidate.system.map</span>
                <span style={{ fontFamily: "'DM Mono', monospace", color: '#536173', fontSize: '0.72rem' }}>mode: production-minded</span>
              </div>

              <div className="grid md:grid-cols-[0.9fr_1.1fr] gap-0">
                <div style={{ padding: 22, borderRight: '1px solid rgba(7,17,31,0.09)' }}>
                  <div style={{ height: 280, position: 'relative', borderRadius: 24, overflow: 'hidden', background: 'linear-gradient(135deg, rgba(20,99,255,0.08), rgba(0,184,148,0.08), rgba(255,107,53,0.08))', border: '1px solid rgba(7,17,31,0.08)' }}>
                    <motion.div animate={{ rotate: 360 }} transition={{ duration: 28, repeat: Infinity, ease: 'linear' }} style={{ position: 'absolute', inset: 34, border: '1px dashed rgba(20,99,255,0.26)', borderRadius: '50%' }} />
                    <motion.div animate={{ rotate: -360 }} transition={{ duration: 34, repeat: Infinity, ease: 'linear' }} style={{ position: 'absolute', inset: 70, border: '1px dashed rgba(255,107,53,0.24)', borderRadius: '50%' }} />
                    <div style={{ position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(rgba(7,17,31,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(7,17,31,0.035) 1px, transparent 1px)', backgroundSize: '28px 28px' }} />
                    <div style={{ position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%, -50%)', width: 106, height: 106, borderRadius: 28, background: '#07111f', color: 'white', display: 'grid', placeItems: 'center', textAlign: 'center', boxShadow: '0 22px 48px rgba(7,17,31,0.22)' }}>
                      <Workflow size={26} />
                      <span style={{ fontFamily: "'DM Mono', monospace", fontSize: '0.68rem', marginTop: 4 }}>AI OPS</span>
                    </div>
                    {trace.slice(0, 4).map((item, i) => {
                      const points = [[18, 22], [68, 16], [76, 68], [18, 72]][i];
                      const Icon = item.icon;
                      return (
                        <motion.div key={item.label} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.4 + i * 0.12 }} style={{ position: 'absolute', left: `${points[0]}%`, top: `${points[1]}%`, transform: 'translate(-50%, -50%)', width: 46, height: 46, borderRadius: 15, display: 'grid', placeItems: 'center', color: item.accent, background: 'rgba(255,255,255,0.78)', border: `1px solid ${item.accent}33`, boxShadow: '0 16px 40px rgba(31,48,71,0.13)' }}>
                          <Icon size={18} />
                        </motion.div>
                      );
                    })}
                  </div>
                </div>

                <div style={{ padding: 22 }}>
                  <div className="grid gap-3">
                    {trace.map((item, i) => {
                      const Icon = item.icon;
                      return (
                        <motion.div key={item.label} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.35 + i * 0.09 }} className="flex items-center gap-4" style={{ padding: '14px 15px', border: '1px solid rgba(7,17,31,0.09)', background: i === 3 ? 'rgba(255,107,53,0.09)' : 'rgba(255,255,255,0.58)', borderRadius: 20 }}>
                          <div style={{ width: 38, height: 38, display: 'grid', placeItems: 'center', borderRadius: 14, background: `${item.accent}12`, color: item.accent }}>
                            <Icon size={18} />
                          </div>
                          <div style={{ flex: 1 }}>
                            <p style={{ fontFamily: "'DM Mono', monospace", color: '#7a8796', fontSize: '0.68rem', textTransform: 'uppercase', letterSpacing: '0.1em' }}>{item.label}</p>
                            <p style={{ color: '#07111f', fontWeight: 800, marginTop: 2 }}>{item.value}</p>
                          </div>
                          <span style={{ color: '#7a8796', fontFamily: "'DM Mono', monospace", fontSize: '0.75rem' }}>0{i + 1}</span>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}


