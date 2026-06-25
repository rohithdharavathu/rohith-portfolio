'use client';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, MessageSquareText } from 'lucide-react';
import { useAgent } from '@/components/agent/AgentContext';

const navLinks = [
  { label: 'Experience', href: '#experience' },
  { label: 'Systems', href: '#projects' },
  { label: 'Ask AI', href: '#agent' },
  { label: 'Resume', href: '#resume' },
  { label: 'Profile', href: '#about' },
  { label: 'Stack', href: '#skills' },
  { label: 'Contact', href: '#contact' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { openAgent } = useAgent();

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', handler);
    return () => window.removeEventListener('scroll', handler);
  }, []);

  const scrollTo = (href: string) => {
    setMobileOpen(false);
    const el = document.querySelector(href);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <motion.nav initial={{ y: -64 }} animate={{ y: 0 }} transition={{ duration: 0.5, ease: 'easeOut' }} className="fixed top-0 left-0 right-0 z-50 transition-all duration-300" style={{ background: scrolled ? 'rgba(247,251,255,0.82)' : 'rgba(247,251,255,0.54)', backdropFilter: 'blur(22px)', borderBottom: scrolled ? '1px solid rgba(7,17,31,0.1)' : '1px solid rgba(7,17,31,0.05)', boxShadow: scrolled ? '0 18px 50px rgba(31,48,71,0.08)' : 'none' }}>
      <div className="section-container">
        <div className="flex items-center justify-between" style={{ height: '68px' }}>
          <a href="#" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="flex items-center justify-center w-11 h-11 rounded-2xl font-bold text-sm transition-all duration-200 hover:scale-105" style={{ background: '#07111f', boxShadow: '0 14px 36px rgba(7,17,31,0.18)', fontFamily: "'Bricolage Grotesque', sans-serif", color: 'white', fontSize: '0.86rem', letterSpacing: '0.02em' }}>
            RD
          </a>

          <div className="hidden md:flex items-center gap-1" style={{ padding: 5, border: '1px solid rgba(7,17,31,0.09)', borderRadius: 999, background: 'rgba(255,255,255,0.56)' }}>
            {navLinks.map((link) => (
              <button key={link.href} onClick={() => scrollTo(link.href)} className="px-3 lg:px-4 py-2 text-sm font-semibold rounded-full transition-all duration-200" style={{ color: '#536173', fontFamily: "'Inter', sans-serif", background: 'transparent', border: 'none', cursor: 'pointer' }} onMouseEnter={(e) => { e.currentTarget.style.color = '#07111f'; e.currentTarget.style.background = 'rgba(20,99,255,0.08)'; }} onMouseLeave={(e) => { e.currentTarget.style.color = '#536173'; e.currentTarget.style.background = 'transparent'; }}>
                {link.label}
              </button>
            ))}
          </div>

          <button onClick={() => { scrollTo('#agent'); openAgent(); }} className="hidden md:flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold transition-all duration-200" style={{ background: 'rgba(0,184,148,0.1)', border: '1px solid rgba(0,184,148,0.22)', color: '#007f67', fontFamily: "'Inter', sans-serif", cursor: 'pointer' }}>
            <MessageSquareText size={15} /> Ask AI
          </button>

          <button className="md:hidden p-2 rounded-md" onClick={() => setMobileOpen(!mobileOpen)} style={{ color: '#07111f', background: 'rgba(255,255,255,0.58)', border: '1px solid rgba(7,17,31,0.1)', cursor: 'pointer' }}>
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} style={{ background: 'rgba(247,251,255,0.96)', borderTop: '1px solid rgba(7,17,31,0.08)', overflow: 'hidden' }}>
            <div className="section-container py-4 flex flex-col gap-1">
              {navLinks.map((link) => (
                <button key={link.href} onClick={() => scrollTo(link.href)} className="text-left px-4 py-3 text-sm font-semibold rounded-2xl w-full" style={{ color: '#536173', fontFamily: "'Inter', sans-serif", background: 'transparent', border: 'none', cursor: 'pointer' }}>
                  {link.label}
                </button>
              ))}
              <button onClick={() => { setMobileOpen(false); scrollTo('#agent'); openAgent(); }} className="flex items-center gap-2 px-4 py-3 rounded-2xl text-sm font-bold mt-2" style={{ background: 'rgba(0,184,148,0.1)', border: '1px solid rgba(0,184,148,0.22)', color: '#007f67', fontFamily: "'Inter', sans-serif", cursor: 'pointer' }}>
                <MessageSquareText size={15} /> Ask AI
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}


