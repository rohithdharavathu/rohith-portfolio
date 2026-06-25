'use client';
import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import TimelineEntry from '@/components/ui/TimelineEntry';

const experiences = [
  {
    company: 'HDFC Bank',
    role: 'Data Scientist - Digital Journeys & WhatsApp Banking',
    period: 'Jan 2026 - Present',
    location: 'Bengaluru, India',
    current: true,
    bullets: [
      'Built XGBoost/LightGBM propensity scoring models over 10M+ monthly active users across 44 behavioral segments, powering WhatsApp nudge campaigns with a 3-4% customer interaction rate lift.',
      'Engineered end-to-end campaign automation pipeline (Axiom API + SQL + Databricks), eliminating 2 hrs of daily manual processing - saving 500+ engineering hours/year.',
      'Built an AI-powered NLP-to-SQL-to-Databricks automation POC with human SQL review, safe Spark SQL validation, Databricks sample execution, notebook generation, scheduled job creation, and audit logs.',
      'Integrated LLM-assisted content generation (Claude API) for personalised nudge copy; deployed Power BI dashboards tracking 20+ KPIs for product heads and analytics leadership.',
    ],
    tags: ['Python', 'SQL', 'XGBoost', 'LightGBM', 'Databricks', 'LangGraph', 'FastAPI', 'Claude API', 'Power BI', 'Axiom API'],
    aiQuestion: 'What did Rohith build at HDFC Bank?',
    side: 'left' as const,
  },
  {
    company: 'Trianz',
    role: 'Software Product Engineer - AI/ML',
    period: 'Sep 2024 - Dec 2025',
    location: 'Bengaluru, India',
    bullets: [
      'Architected Adaptive LMS: production multi-agent AI system with LangChain orchestration on AWS ECS + Azure DevOps CI/CD - closed-loop agentic pipeline (Planner -> Retriever -> Assessor).',
      'Built agentic RAG pipeline retrieving learner proficiency from database, updating knowledge graph dynamically - personalised content routing reduced course completion cycles by 35%.',
      'Recognised as top internal AI innovation across engineering org; first end-to-end production agentic LLM system shipped at Trianz.',
    ],
    tags: ['Python', 'LangChain', 'LangGraph', 'AWS ECS', 'Azure DevOps', 'Docker', 'FastAPI'],
    aiQuestion: 'What did Rohith build at Trianz?',
    side: 'right' as const,
  },
];

export default function Experience() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-80px' });

  return (
    <section id="experience" className="section-padding" ref={ref}>
      <div className="section-container">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7 }}
          className="text-center mb-16"
        >
          <p className="section-label">Work Experience</p>
          <h2 className="section-title">Where I&apos;ve Worked</h2>
          <div className="divider mx-auto" />
        </motion.div>

        <div className="relative">
          {/* Violet->cyan timeline line */}
          <div
            className="absolute hidden md:block"
            style={{
              left: '50%',
              transform: 'translateX(-50%)',
              top: 0, bottom: 0,
              width: '1px',
              background: 'linear-gradient(180deg, transparent, #1463ff 15%, #00b894 85%, transparent)',
            }}
          />

          <div className="flex flex-col gap-12 md:gap-16">
            {experiences.map((exp, i) => (
              <div key={exp.company} className="md:relative block">
                {/* Mobile */}
                <div className="md:hidden card-base card-top-border" style={{ padding: '24px' }}>
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div>
                      <h3 style={{ fontFamily: "'Bricolage Grotesque', sans-serif", fontSize: '1.2rem', fontWeight: 700, color: '#07111f', marginBottom: '0.25rem' }}>
                        {exp.company}
                      </h3>
                      <p style={{ color: '#00b894', fontSize: '0.88rem', fontWeight: 500, fontFamily: "'Inter', sans-serif" }}>
                        {exp.role}
                      </p>
                    </div>
                    {exp.current && (
                      <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full flex-shrink-0"
                        style={{ background: 'rgba(0,184,148,0.09)', border: '1px solid rgba(0,184,148,0.28)', fontSize: '0.68rem', color: '#00b894', fontFamily: "'DM Mono', monospace" }}>
                        <span className="pulse-dot" style={{ width: '6px', height: '6px' }} />
                        Current
                      </span>
                    )}
                  </div>
                  <p style={{ fontFamily: "'DM Mono', monospace", fontSize: '0.72rem', color: '#536173', marginBottom: '16px' }}>
                    {exp.period} - {exp.location}
                  </p>
                  <ul className="flex flex-col gap-3 mb-4">
                    {exp.bullets.map((b, j) => (
                      <li key={j} className="flex gap-2.5" style={{ fontSize: '0.875rem', color: '#536173', fontFamily: "'Inter', sans-serif", lineHeight: 1.65 }}>
                        <span style={{ color: '#1463ff', flexShrink: 0, marginTop: '0.25rem' }}>{'>'}</span>
                        {b}
                      </li>
                    ))}
                  </ul>
                  <div className="flex flex-wrap gap-2">{exp.tags.map((tag) => <span key={tag} className="tag">{tag}</span>)}</div>
                </div>
                {/* Desktop */}
                <div className="hidden md:block">
                  <TimelineEntry {...exp} index={i} isInView={isInView} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}


