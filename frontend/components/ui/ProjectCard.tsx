'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GitBranch, X, ExternalLink, MessageSquareText } from 'lucide-react';
import { useAgent } from '@/components/agent/AgentContext';

interface ProjectCardProps {
  name: string;
  description: string;
  longDescription: string;
  stack: string[];
  github?: string;
  liveUrl?: string;
  featured?: boolean;
  aiQuestion: string;
  index: number;
  isInView: boolean;
}

export default function ProjectCard({
  name, description, longDescription, stack, github, liveUrl, featured, aiQuestion, index, isInView,
}: ProjectCardProps) {
  const [expanded, setExpanded] = useState(false);
  const { openAgent } = useAgent();
  const accent = featured ? '#ff6b35' : ['#1463ff', '#00b894', '#6d5dfc', '#ff6b35'][index % 4];

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 38 }}
        animate={isInView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.6, delay: index * 0.08 }}
        className="card-base project-tile flex flex-col cursor-pointer"
        style={{
          padding: featured ? '28px' : '23px',
          minHeight: featured ? 360 : 300,
          borderColor: featured ? `${accent}4d` : 'rgba(7,17,31,0.1)',
          background: featured
            ? `linear-gradient(135deg, rgba(255,255,255,0.86), rgba(255,255,255,0.64)), radial-gradient(circle at 100% 0%, ${accent}1f, transparent 38%)`
            : 'rgba(255,255,255,0.68)',
        }}
        onClick={() => setExpanded(true)}
        whileHover={{ scale: 1.01 }}
      >
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 mb-2">
              <span style={{ width: 9, height: 9, borderRadius: '50%', background: accent, boxShadow: `0 0 0 6px ${accent}18`, flexShrink: 0 }} />
              <span style={{ fontFamily: "'DM Mono', monospace", color: '#7a8796', fontSize: '0.67rem', letterSpacing: '0.12em', textTransform: 'uppercase' }}>
                {featured ? 'flagship system' : `case file 0${index + 1}`}
              </span>
            </div>
            <h3 style={{ fontFamily: "'Bricolage Grotesque', sans-serif", fontSize: featured ? '1.55rem' : '1.2rem', fontWeight: 800, color: '#07111f', lineHeight: 1.02 }}>
              {name}
            </h3>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            {liveUrl && (
              <a href={liveUrl} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} className="project-icon-button" aria-label="Open live project">
                <ExternalLink size={15} />
              </a>
            )}
            {github && (
              <a href={github} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} className="project-icon-button" aria-label="Open GitHub">
                <GitBranch size={15} />
              </a>
            )}
          </div>
        </div>

        <p style={{ fontSize: '0.92rem', color: '#536173', lineHeight: 1.68, marginBottom: '18px', flex: 1, fontFamily: "'Inter', sans-serif" }}>
          {description}
        </p>

        <div className="flex flex-wrap gap-1.5 mb-5">
          {stack.slice(0, featured ? 9 : 7).map((s) => <span key={s} className="tag">{s}</span>)}
        </div>

        <div className="flex items-center justify-between gap-3 mt-auto">
          {liveUrl && <span style={{ fontSize: '0.68rem', fontFamily: "'DM Mono', monospace", color: '#00b894', fontWeight: 800 }}>LIVE</span>}
          <button onClick={(e) => { e.stopPropagation(); openAgent(aiQuestion); }} className="chip" style={{ fontSize: '0.72rem' }}>
            <MessageSquareText size={13} /> Ask AI
          </button>
        </div>
      </motion.div>

      <AnimatePresence>
        {expanded && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(7,17,31,0.46)', backdropFilter: 'blur(14px)' }} onClick={() => setExpanded(false)}>
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }} transition={{ type: 'spring', damping: 25, stiffness: 300 }} className="card-base w-full max-w-2xl relative" style={{ padding: '30px', maxHeight: '82vh', overflowY: 'auto' }} onClick={(e) => e.stopPropagation()}>
              <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '4px', background: `linear-gradient(90deg, ${accent}, #1463ff, #00b894)`, borderRadius: '28px 28px 0 0' }} />
              <button onClick={() => setExpanded(false)} className="absolute top-5 right-5 project-icon-button" style={{ border: 'none' }} aria-label="Close project details">
                <X size={18} />
              </button>

              <p style={{ fontFamily: "'DM Mono', monospace", color: accent, fontSize: '0.72rem', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 10 }}>system brief</p>
              <h3 style={{ fontFamily: "'Bricolage Grotesque', sans-serif", fontSize: 'clamp(1.8rem, 5vw, 3rem)', fontWeight: 800, color: '#07111f', marginBottom: '14px', paddingRight: '2rem', lineHeight: 0.98 }}>
                {name}
              </h3>

              <p style={{ fontSize: '0.94rem', color: '#536173', lineHeight: 1.78, marginBottom: '22px', fontFamily: "'Inter', sans-serif", whiteSpace: 'pre-line' }}>
                {longDescription}
              </p>

              <div className="flex flex-wrap gap-1.5 mb-6">
                {stack.map((s) => <span key={s} className="tag">{s}</span>)}
              </div>

              <div className="flex flex-wrap gap-3">
                {liveUrl && <a href={liveUrl} target="_blank" rel="noopener noreferrer" className="btn-secondary" style={{ padding: '0.6rem 1rem', fontSize: '0.86rem' }}><ExternalLink size={14} /> View Live</a>}
                {github && <a href={github} target="_blank" rel="noopener noreferrer" className="btn-secondary" style={{ padding: '0.6rem 1rem', fontSize: '0.86rem' }}><GitBranch size={14} /> GitHub</a>}
                <button onClick={() => { setExpanded(false); openAgent(aiQuestion); }} className="btn-primary" style={{ padding: '0.6rem 1rem', fontSize: '0.86rem' }}>
                  <MessageSquareText size={14} /> Ask AI
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

